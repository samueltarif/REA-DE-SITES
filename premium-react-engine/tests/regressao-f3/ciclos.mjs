// Regressão de animação e controles (ERR-0068/0069/0070): 10 ciclos ida/volta com perturbações, colisões
// nos dois sentidos, reprodução após o fim, rótulos, troca de modelo, interferência e alternância rápida.
// Uso: node ciclos.mjs 1440x900   (servidor em REG_URL)
import fs from "node:fs";
import { launch, open, clickText, sleep, rendererInfo, OUT } from "./lib.mjs";
import { MEASURE_SRC, M, pctOf, sampleRun } from "./measure.mjs";

const [W, H] = (process.argv[2] || "1440x900").split("x").map(Number);
const tag = `${W}x${H}`;
const fails = [];
const check = (name, ok, detail) => { if (!ok) fails.push({ name, detail }); return ok; };
const browser = await launch();
const { page, errors } = await open(browser, { width: W, height: H, mobile: W < 640 });
await page.evaluate(MEASURE_SRC);
await sleep(3000);
if (await page.getByRole("button", { name: "Abrir Controles 3D" }).count()) await clickText(page, "Abrir Controles 3D");
await sleep(500);
await M(page, "captureBase");
const base = await M(page, "snapshot");
const R = { tag, cycles: [], probes: {} };
const waitPct = (cond, v, timeout = 40000) =>
  page.waitForFunction(([c, x]) => { const p = +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", ""); return c === ">=" ? p >= x : p <= x; }, [cond, v], { timeout });
const diffBase = async () => M(page, "diff", base, await M(page, "snapshot"));
const zero = (d) => d.maxPos < 1e-5 && d.maxRot < 1e-5 && d.maxScale < 1e-5 && !d.countMismatch;

// Ida e volta amostradas quadro a quadro.
R.fwd = await sampleRun(page, () => clickText(page, "Reiniciar"), () => +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", "") >= 100);
R.rev = await sampleRun(page, () => clickText(page, "Inverter movimento"), () => +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", "") <= 0);
for (const [k, run] of [["ida", R.fwd], ["volta", R.rev]]) {
  check(`${k}: 0 gomas na tampa`, run.maxGummiesInsideLid === 0 && run.maxGummyLidAabb === 0, run.maxGummyLidAabb);
  check(`${k}: 0 penetrações novas no vidro`, run.maxWallCross === 0, run.maxWallCross);
  check(`${k}: piso de água estável`, run.maxWaterYRange < 0.05 && run.maxRootTilt === 0, [run.maxWaterYRange, run.maxRootTilt]);
  check(`${k}: sem cortes`, run.framesCutTop + run.framesCutBottom + run.framesCutSide === 0, run.maxNdc);
}
const etapas = R.fwd.stagesSeen.filter((s) => /^\d\d\/08/.test(s));
check("rótulos 01→08 em ordem", etapas.length === 8 && etapas.every((s, i) => s.startsWith(String(i + 1).padStart(2, "0"))), etapas);
check("fim exato em 0% após inverter", (await pctOf(page)) === 0, await pctOf(page));
check("pose original após ida e volta", zero(await diffBase()), await diffBase());

// Reproduzir depois do fim recomeça.
await clickText(page, "Reiniciar"); await waitPct(">=", 100);
check("fim exato em 100%", (await pctOf(page)) === 100, await pctOf(page));
await clickText(page, "Reproduzir demonstração"); await sleep(1500);
R.probes.replayAfterEnd = await pctOf(page);
check("Reproduzir após 100% recomeça", R.probes.replayAfterEnd > 0 && R.probes.replayAfterEnd < 60, R.probes.replayAfterEnd);
await waitPct(">=", 100);

// 10 ciclos com perturbações.
const perturb = {
  2: async () => { await clickText(page, "Econômico"); await sleep(500); await clickText(page, "Ultra"); },
  3: async () => { await clickText(page, "Violeta"); await sleep(500); await clickText(page, "Porcelana"); await sleep(500); await clickText(page, "Lavanda"); },
  4: async () => { await page.setViewportSize({ width: Math.round(W * 0.7), height: Math.round(H * 0.8) }); await sleep(600); await page.setViewportSize({ width: W, height: H }); },
  5: async () => { await clickText(page, "Pausar"); await sleep(400); await clickText(page, "Reproduzir demonstração"); },
  6: async () => { await clickText(page, "Inverter movimento"); await sleep(500); await clickText(page, "Inverter movimento"); },
  7: async () => { await clickText(page, "Alto"); },
};
for (let i = 1; i <= 10; i++) {
  await clickText(page, "Reiniciar");
  await sleep(2200);
  if (perturb[i]) await perturb[i]();
  await waitPct(">=", 100); const endF = await pctOf(page);
  await clickText(page, "Inverter movimento");
  await waitPct("<=", 0); await sleep(600);
  const d = await diffBase();
  R.cycles.push({ cycle: i, perturb: !!perturb[i], endFwd: endF, endRev: await pctOf(page), ...d });
  check(`ciclo ${i} volta à pose original`, zero(d) && endF === 100, d);
}

// Troca de modelo no meio da demonstração preserva o progresso.
await clickText(page, "Reiniciar"); await waitPct(">=", 40);
await clickText(page, "Pausar"); const before = await pctOf(page);
// Volta depois ao modelo que estava ativo no início (Mobile no celular, Desktop no computador).
const original = (await page.locator('button[aria-pressed="true"]', { hasText: /^(Desktop|Mobile)/ }).first().innerText()).split("\n")[0].trim();
R.probes.originalModel = original;
await page.getByRole("button", { name: /^Master Web/ }).click();
await page.waitForFunction(() => window.__aud.seen.filter((o) => o.isScene).length > 0, null, { timeout: 30000 }); await sleep(5000);
R.probes.switchModel = { before, after: await pctOf(page), frame: await M(page, "frame") };
check("troca de modelo preserva o progresso", R.probes.switchModel.after === before, R.probes.switchModel);
check("troca de modelo sem gomas na tampa", R.probes.switchModel.frame.gummiesInsideLid === 0, R.probes.switchModel.frame);
await page.getByRole("button", { name: new RegExp("^" + original.split(" ")[0]) }).click(); await sleep(5000);
await clickText(page, "Redefinir tudo"); await sleep(2500);
check("Redefinir tudo após troca de modelo", zero(await diffBase()), await diffBase());

// Interferência: controle manual com a demonstração pausada no meio.
await clickText(page, "Reiniciar"); await waitPct(">=", 50); await clickText(page, "Pausar");
await clickText(page, "Girar Frasco"); await sleep(2000);
R.probes.manualRewind = await pctOf(page);
check("controle manual leva a demonstração a 0%", R.probes.manualRewind === 0, R.probes.manualRewind);
await clickText(page, "Pausar Giro"); await sleep(3000);
check("sem resíduo após girar e parar", zero(await diffBase()), await diffBase());
R.manual = await sampleRun(page, async () => { await clickText(page, "Dispersar Gomas"); await sleep(2500); await clickText(page, "Reproduzir demonstração"); },
  () => +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", "") >= 60);
check("dispersar → reproduzir sem gomas na tampa", R.manual.maxGummiesInsideLid === 0 && R.manual.maxGummyLidAabb === 0, R.manual.maxGummyLidAabb);
check("dispersar → reproduzir sem cortes", R.manual.framesCutTop + R.manual.framesCutSide + R.manual.framesCutBottom === 0, R.manual.maxNdc);
await clickText(page, "Redefinir tudo"); await sleep(3000);
check("Redefinir tudo volta à pose", zero(await diffBase()), await diffBase());

// Alternância rápida entre controles.
R.rapid = await sampleRun(page, async () => {
  for (let k = 0; k < 3; k++) {
    for (const b of ["Reproduzir demonstração", "Pausar", "Inverter movimento", "Abrir Tampa", "Reiniciar", "Separar Peças", "Dispersar Gomas", "Redefinir tudo"]) {
      if (await page.getByRole("button", { name: b, exact: true }).count()) await clickText(page, b);
      await sleep(150);
    }
  }
  await sleep(4500);
}, () => true);
check("alternância rápida sem gomas na tampa", R.rapid.maxGummiesInsideLid === 0 && R.rapid.maxGummyLidAabb === 0, R.rapid.maxGummyLidAabb);
check("alternância rápida termina na pose original", zero(await diffBase()), await diffBase());

// Redefinir câmera não altera a pose; Redefinir tudo reconduz tudo.
await clickText(page, "Abrir Tampa"); await sleep(2000);
await clickText(page, "Redefinir câmera"); await sleep(800);
R.probes.camResetKeepsPose = (await diffBase()).maxPos > 0.1;
check("Redefinir câmera preserva a pose aberta", R.probes.camResetKeepsPose, null);
await clickText(page, "Redefinir tudo"); await sleep(3000);
check("Redefinir tudo fecha a tampa", zero(await diffBase()), await diffBase());

R.renderer = await rendererInfo(page);
R.errors = errors;
check("0 erros de console", errors.length === 0, errors.slice(0, 3));
fs.writeFileSync(`${OUT}/medicoes/ciclos-${tag}.json`, JSON.stringify({ fails, R }, null, 1));
console.log(JSON.stringify({ cycles: R.cycles.map((c) => [c.cycle, c.maxPos, c.maxRot, c.endFwd, c.endRev]), probes: R.probes, renderer: R.renderer }));
console.log(fails.length ? `FALHAS (${fails.length}):\n` + fails.map((f) => `- ${f.name} · ${JSON.stringify(f.detail)}`).join("\n") : `PASS: ciclos ${tag}`);
await browser.close();
process.exit(fails.length ? 1 : 0);
