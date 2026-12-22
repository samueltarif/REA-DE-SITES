// Auditoria da demonstração em 8 etapas: quadros-chave, colisões, enquadramento e 10 ciclos.
import fs from "node:fs";
import { launch, open, clickText, sleep, startRec, stopRec, rendererInfo, OUT } from "./lib.mjs";
import { MEASURE_SRC } from "./measure.mjs";

const W = +(process.argv[2] || 1440), H = +(process.argv[3] || 900);
const tag = `${W}x${H}`;
const browser = await launch();
const { page, errors } = await open(browser, { width: W, height: H, mobile: W < 640 });
await page.evaluate(MEASURE_SRC);
await sleep(2500);
if (!(await page.getByRole("button", { name: "Pausar", exact: true }).count())) await clickText(page, "Abrir Controles 3D");
const pct = async () => +(await page.getByTestId("demo-stage-label").innerText()).replace("%", "");
const M = (fn, ...a) => page.evaluate(([f, x]) => window.__audM[f](...x), [fn, a]);
const base = await M("snapshot");
const profile = await M("glassProfile");
const R = { tag, profileSample: profile.filter((_, i) => i % 6 === 0), rest: await M("frame"), stages: [], timeline: [], cycles: [], probes: {} };

// Amostragem contínua de cada quadro durante uma reprodução completa.
async function sampleRun(label) {
  await page.evaluate(() => {
    window.__tl = [];
    const loop = () => {
      const el = document.querySelector('[data-testid="demo-stage-label"]');
      window.__tl.push({ p: el ? +el.textContent.replace("%", "") : -1, ...window.__audM.frame() });
      if (window.__tlOn) requestAnimationFrame(loop);
    };
    window.__tlOn = true; requestAnimationFrame(loop);
  });
  await clickText(page, "Reiniciar");
  await page.waitForFunction(() => document.querySelector('[data-testid="demo-stage-label"]').textContent.replace("%", "") >= 98, null, { timeout: 30000 });
  await sleep(400);
  const tl = await page.evaluate(() => { window.__tlOn = false; return window.__tl; });
  const agg = (k) => Math.max(...tl.map((s) => s[k]));
  return { label, samples: tl.length, maxGummiesInsideLid: agg("gummiesInsideLid"), maxGummiesCrossingWall: agg("gummiesCrossingGlassWall"),
    framesCutTop: tl.filter((s) => s.cutTop).length, framesCutSide: tl.filter((s) => s.cutSide).length, maxNdcTop: Math.max(...tl.map((s) => s.ndc.top)),
    maxLidNdc: Math.max(...tl.map((s) => s.ndc.lidTop)), maxWaterYRange: agg("waterYRange"), maxGumTopY: agg("gumTopY"),
    firstLidHit: tl.find((s) => s.gummiesInsideLid > 0)?.p ?? null, firstWallHit: tl.find((s) => s.gummiesCrossingGlassWall > R.rest.gummiesCrossingGlassWall)?.p ?? null };
}

await startRec(page);
R.timeline.push(await sampleRun("ciclo-amostrado"));
R.frameStatsDemo = await stopRec(page);

// Quadros-chave pausados.
await clickText(page, "Reiniciar");
for (const target of [8, 16, 24, 32, 40, 50, 62, 70, 80, 86, 92, 100]) {
  await page.waitForFunction((t) => +document.querySelector('[data-testid="demo-stage-label"]').textContent.replace("%", "") >= t, target, { timeout: 30000 });
  await clickText(page, "Pausar");
  await sleep(250);
  const shot = `capturas/demo-${tag}-${String(target).padStart(3, "0")}.png`;
  await page.screenshot({ path: `${OUT}/${shot}` });
  R.stages.push({ target, at: await pct(), shot, ...(await M("frame")) });
  if (target < 100) await clickText(page, "Reproduzir demonstração");
}

// Reproduzir após o fim, sem Reiniciar.
await clickText(page, "Reproduzir demonstração"); await sleep(1500);
R.probes.replayAfterEnd = { pctAfter1500ms: await pct() };

// 10 ciclos ida (Reiniciar) e volta (Inverter) com perturbações.
const perturb = {
  3: async () => { await clickText(page, "Econômico"); await sleep(600); await clickText(page, "Ultra"); },
  4: async () => { await clickText(page, "Violeta"); await sleep(600); await clickText(page, "Porcelana"); },
  5: async () => { await page.setViewportSize({ width: Math.round(W * 0.7), height: Math.round(H * 0.8) }); await sleep(600); await page.setViewportSize({ width: W, height: H }); },
  7: async () => { await clickText(page, "Pausar"); await sleep(300); await clickText(page, "Reproduzir demonstração"); },
};
for (let i = 1; i <= 10; i++) {
  await clickText(page, "Reiniciar");
  await sleep(2600);
  if (perturb[i]) await perturb[i]();
  await page.waitForFunction(() => document.querySelector('[data-testid="demo-stage-label"]').textContent.replace("%", "") >= 98, null, { timeout: 40000 }); await sleep(1200); const endF = await pct();
  await clickText(page, "Inverter movimento");
  await page.waitForFunction(() => +document.querySelector('[data-testid="demo-stage-label"]').textContent.replace("%", "") <= 2, null, { timeout: 40000 });
  await sleep(1500);
  R.cycles.push({ cycle: i, perturb: !!perturb[i], labelEndFwd: endF, labelEndRev: await pct(), ...(await M("diff", base, await M("snapshot"))) });
}

// Interferência: pausar no meio e acionar um controle manual (desativa a demonstração sem reset).
await clickText(page, "Reiniciar");
await page.waitForFunction(() => +document.querySelector('[data-testid="demo-stage-label"]').textContent.replace("%", "") >= 50, null, { timeout: 30000 });
await clickText(page, "Pausar");
await clickText(page, "Girar Frasco"); await sleep(400); await clickText(page, "Pausar Giro"); await sleep(3500);
R.probes.manualAfterPausedDemo = { ...(await M("diff", base, await M("snapshot"))), frame: await M("frame") };
await page.screenshot({ path: `${OUT}/capturas/interferencia-${tag}-manual-apos-pausa.png` });
await clickText(page, "Redefinir tudo"); await sleep(2500); // botão renomeado na M-F3.4A ("Redefinir" virou "Redefinir tudo")
R.probes.afterRedefinir = await M("diff", base, await M("snapshot"));

// Troca de modelo durante a demonstração.
await clickText(page, "Reiniciar"); await sleep(2500);
await page.getByRole("button", { name: /^Master Web/ }).click();
await sleep(6000);
R.probes.switchModelMidDemo = { pct: await pct(), frame: await M("frame").catch((e) => String(e)) };
R.renderer = await rendererInfo(page);
R.errors = errors;
fs.writeFileSync(`${OUT}/medicoes/demo-${tag}.json`, JSON.stringify(R, null, 1));
console.log(JSON.stringify({ timeline: R.timeline, cycles: R.cycles, probes: R.probes, frameStatsDemo: R.frameStatsDemo, errors }, null, 1));
await browser.close();
