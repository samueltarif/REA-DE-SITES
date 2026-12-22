// Regressão dos efeitos (M-F3.5): repouso após ida/volta, zero compilações durante a animação,
// níveis de qualidade sem recompilar, vazamento de memória, movimento reduzido e quadros.
// Uso: node vfx.mjs 1440x900   (servidor em REG_URL)
import fs from "node:fs";
import { launch, open, clickText, sleep, rendererInfo, startRec, stopRec, OUT } from "./lib.mjs";

const [W, H] = (process.argv[2] || "1440x900").split("x").map(Number);
const tag = `${W}x${H}`;
const fails = [];
const R = { tag };
const check = (name, ok, detail) => { if (!ok) fails.push({ name, detail }); return ok; };
const probe = (page) => page.evaluate(() => ({ ...window.__sTarifVfx }));
const pctOf = (page) => page.evaluate(() => +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", ""));
const waitPct = (page, cond, v) => page.waitForFunction(([c, x]) => {
  const p = +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", "");
  return c === ">=" ? p >= x : p <= x;
}, [cond, v], { timeout: 40000 });
const panel = async (page) => { const b = page.getByRole("button", { name: "Abrir Controles 3D" }); if (await b.count()) { await b.first().click(); await sleep(300); } };
const atRest = (p) => p.open === 0 && p.disperse === 0 && p.surge === 0 && p.swirl === 0 && p.rippleEnergy === 0;

const browser = await launch();
const { page, errors } = await open(browser, { width: W, height: H, mobile: W < 640 });
await sleep(4000);
await panel(page);
// Linha de base só depois do aquecimento (HDRIs secundários e sombras compilam nos primeiros segundos).
const stable = async (pg) => {
  let last = -1, same = 0;
  for (let i = 0; i < 80 && same < 6; i++) { const n = (await rendererInfo(pg)).programs; same = n === last ? same + 1 : 0; last = n; await sleep(500); }
};
await stable(page);
R.inicio = await rendererInfo(page);
R.probeInicio = await probe(page);
check("efeitos montados (gotas, partículas, bolhas, água polar)", R.probeInicio.droplets > 0 && R.probeInicio.dust > 0 && R.probeInicio.bubbles > 0 && R.probeInicio.floorVertices > 5000, R.probeInicio);
check("repouso inicial", atRest(R.probeInicio), R.probeInicio);

// Ida: amostra os efeitos e o tempo de quadro; nenhum programa novo pode surgir.
await startRec(page);
await clickText(page, "Reiniciar");
const peaks = { open: 0, disperse: 0, surge: 0, swirl: 0, rippleEnergy: 0 };
while ((await pctOf(page)) < 100) {
  const p = await probe(page);
  for (const k of Object.keys(peaks)) peaks[k] = Math.max(peaks[k], p[k]);
  await sleep(120);
}
R.quadrosIda = await stopRec(page);
R.picos = peaks;
R.posIda = await rendererInfo(page);
check("efeitos acionados na ida", peaks.open > 0.9 && peaks.disperse > 0.9 && peaks.surge > 0.5 && peaks.rippleEnergy > 0, peaks);
check("0 programas novos durante a animação", R.posIda.programs === R.inicio.programs, [R.inicio.programs, R.posIda.programs]);
check("repouso em 100%", atRest(await probe(page)), await probe(page));

await clickText(page, "Inverter movimento");
await waitPct(page, "<=", 0); await sleep(500);
R.probeVolta = await probe(page);
check("repouso exato após ida e volta", atRest(R.probeVolta), R.probeVolta);

// Níveis de qualidade: só muda a quantidade desenhada (sem programas novos além da troca de sombras).
const tiers = {};
for (const [label, key] of [["Econômico", "economic"], ["Ultra", "ultra"], ["Alto", "high"]]) {
  await clickText(page, label); await sleep(1500); await stable(page);
  tiers[key] = await probe(page);
}
R.niveis = tiers;
check("níveis crescentes", tiers.economic.dust < tiers.high.dust && tiers.high.dust < tiers.ultra.dust && tiers.economic.droplets < tiers.ultra.droplets, tiers);
const afterTiers = await rendererInfo(page);
await clickText(page, "Reiniciar"); await waitPct(page, ">=", 100);
R.posNiveis = await rendererInfo(page);
check("0 programas novos na demonstração após trocar níveis", R.posNiveis.programs === afterTiers.programs, [afterTiers.programs, R.posNiveis.programs]);

// Controles manuais acionam os efeitos e voltam ao repouso.
await clickText(page, "Inverter movimento"); await waitPct(page, "<=", 0); await sleep(400);
await clickText(page, "Dispersar Gomas"); await sleep(3200);
R.manual = await probe(page);
check("controle manual aciona gotas e dispersão", R.manual.open > 0.9 && R.manual.disperse > 0.9, R.manual);
await clickText(page, "Recolher Gomas"); await sleep(4200);
R.manualRepouso = await probe(page);
check("controle manual volta ao repouso", R.manualRepouso.open === 0 && R.manualRepouso.disperse === 0, R.manualRepouso);

// Vazamento: geometrias/texturas estáveis após 3 ciclos.
const g0 = await rendererInfo(page);
for (let i = 0; i < 3; i++) {
  await clickText(page, "Reiniciar"); await waitPct(page, ">=", 100);
  await clickText(page, "Inverter movimento"); await waitPct(page, "<=", 0);
}
await sleep(600);
R.posCiclos = await rendererInfo(page);
check("sem vazamento após 3 ciclos", R.posCiclos.geometries === g0.geometries && R.posCiclos.textures === g0.textures, [g0, R.posCiclos]);
R.errors = errors;
check("sem erros no console", errors.length === 0, errors);
await browser.close();

// Movimento reduzido: efeitos estáticos (sem tempo ambiente nem agitação), sem erros.
const b2 = await launch();
const rm = await open(b2, { width: W, height: H, mobile: W < 640, reducedMotion: "reduce" });
await sleep(3500);
const p1 = await probe(rm.page); await sleep(1200); const p2 = await probe(rm.page);
R.movimentoReduzido = { p1, p2, errors: rm.errors };
check("movimento reduzido: sem agitação", p2.stir === 0 && atRest(p2), p2);
check("movimento reduzido: sem erros", rm.errors.length === 0, rm.errors);
await b2.close();

R.fails = fails;
fs.mkdirSync(`${OUT}/medicoes`, { recursive: true });
fs.writeFileSync(`${OUT}/medicoes/vfx-${tag}.json`, JSON.stringify(R, null, 1));
const q = R.quadrosIda;
console.log(`${tag} programas ${R.inicio.programs}→${R.posIda.programs} · ida fps ${q?.fpsAvg} p95 ${q?.p95} ms máx ${q?.max} ms`);
console.log(fails.length ? `FAIL vfx ${tag}: ${JSON.stringify(fails).slice(0, 1500)}` : `PASS vfx ${tag}`);
process.exit(fails.length ? 1 : 0);
