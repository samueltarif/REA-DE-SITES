// Regressão de enquadramento (ERR-0066/0067/0071): repouso, demonstração quadro a quadro, ordem dos presets,
// recarga e redimensionamento. Uso: node framing.mjs 1440x900 [390x844 ...]   (servidor em REG_URL)
import fs from "node:fs";
import { launch, open, clickText, sleep, OUT, BASE } from "./lib.mjs";
import { MEASURE_SRC, M, pctOf, sampleRun } from "./measure.mjs";

const list = (process.argv.slice(2).length ? process.argv.slice(2) : ["1920x1080", "1440x900", "1366x768", "768x1024", "390x844", "360x800"]).map((s) => s.split("x").map(Number));
const R = {};
const fails = [];
const check = (tag, name, ok, detail) => { if (!ok) fails.push({ tag, name, detail }); return ok; };
const openPanel = async (page) => { const b = page.getByRole("button", { name: "Abrir Controles 3D" }); if (await b.count()) { await b.first().click(); await sleep(300); } };
const closePanel = async (page) => {
  for (const n of ["Ocultar", "Recolher"]) { const b = page.getByRole("button", { name: n, exact: true }); if (await b.count()) { await b.first().click(); await sleep(400); } }
};
const camKey = (f) => [...f.cam, ...f.target].map((x) => x.toFixed(2)).join(",");

const browser = await launch();
for (const [w, h] of list) {
  const tag = `${w}x${h}`;
  const mobile = w < 640;
  const { page, ctx, errors } = await open(browser, { width: w, height: h, mobile });
  await page.evaluate(MEASURE_SRC);
  await sleep(3200);
  const baseInfo = await M(page, "captureBase");
  const r = (R[tag] = { baseInfo });
  r.rest = await M(page, "frame");
  await page.screenshot({ path: `${OUT}/capturas/repouso-${tag}.png` });
  check(tag, "repouso sem corte", !r.rest.cutTop && !r.rest.cutBottom && !r.rest.cutSide, r.rest.ndc);
  check(tag, "tampa fora do título", r.rest.lidOverTitlePx === 0, r.rest.lidOverTitlePx);
  check(tag, "alvo convergido (y ≥ 0,45)", r.rest.target[1] > 0.45, r.rest.target);

  // Demonstração completa, painel recolhido (celular: gaveta recolhida).
  await closePanel(page);
  const startBtn = async () => {
    if (await page.getByRole("button", { name: "Reproduzir demonstração", exact: true }).count()) return clickText(page, "Reproduzir demonstração");
    await openPanel(page); await clickText(page, "Reiniciar"); await closePanel(page);
  };
  r.demoFwd = await sampleRun(page, startBtn, () => +document.querySelector('[data-testid="demo-progress"]')?.textContent.replace("%", "") >= 100);
  check(tag, "demo sem corte", r.demoFwd.framesCutTop + r.demoFwd.framesCutBottom + r.demoFwd.framesCutSide === 0, r.demoFwd.maxNdc);
  check(tag, "demo: 0 gomas na tampa", r.demoFwd.maxGummiesInsideLid === 0 && r.demoFwd.maxGummyLidAabb === 0, r.demoFwd.maxGummyLidAabb);
  check(tag, "demo: 0 gomas na parede", r.demoFwd.maxWallCross === 0, r.demoFwd.maxWallCross);
  check(tag, "demo: água parada", r.demoFwd.maxWaterYRange < 0.05 && r.demoFwd.maxRootTilt === 0, [r.demoFwd.maxWaterYRange, r.demoFwd.maxRootTilt]);
  check(tag, "demo: tampa fora do título", r.demoFwd.maxLidOverTitlePx === 0, r.demoFwd.maxLidOverTitlePx);

  // Quadros-chave (demonstração dirigida até o ponto e pausada).
  r.keyframes = [];
  await openPanel(page);
  await clickText(page, "Reiniciar");
  for (const target of [10, 22, 34, 48, 56, 70, 86, 94]) {
    await page.waitForFunction((t) => +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", "") >= t, target, { timeout: 30000 });
    await clickText(page, "Pausar");
    await closePanel(page); await sleep(700);
    const shot = `capturas/demo-${tag}-${String(target).padStart(3, "0")}.png`;
    await page.screenshot({ path: `${OUT}/${shot}` });
    r.keyframes.push({ target, at: await pctOf(page).catch(() => null), shot, ...(await M(page, "frame")) });
    await openPanel(page);
    await clickText(page, "Reproduzir demonstração");
  }
  await page.waitForFunction(() => +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", "") >= 100, null, { timeout: 30000 });

  // Independência da ordem dos presets: Completa direto x depois de passar por todos os outros.
  await clickText(page, "Redefinir tudo"); await sleep(2600);
  await clickText(page, mobile ? "Celular Vertical" : "Completa"); await sleep(2600);
  const direct = await M(page, "frame");
  for (const p of ["Frontal", "Tampa Cromada", "Gomas Internas", "Rótulo S. Tarif", "Frasco Aberto", "Perspectiva"]) { await clickText(page, p); await sleep(900); }
  await clickText(page, mobile ? "Celular Vertical" : "Completa"); await sleep(3200);
  const after = await M(page, "frame");
  r.presetOrder = { direct: camKey(direct), after: camKey(after) };
  check(tag, "presets independentes da ordem", camKey(direct) === camKey(after), r.presetOrder);
  r.macroTampa = await (async () => { await clickText(page, "Tampa Cromada"); await sleep(2600); return M(page, "frame"); })();

  // Recarga e redimensionamento.
  await page.reload({ waitUntil: "load" });
  await page.waitForFunction(() => window.__aud.seen.some((o) => o.isScene && o.getObjectByName && o.getObjectByName("Pivot_Tampa_Rosca")), null, { timeout: 60000 });
  await page.evaluate(MEASURE_SRC); await sleep(3200);
  r.reload = await M(page, "frame");
  check(tag, "recarga reproduz o repouso", camKey(r.reload) === camKey(r.rest), [camKey(r.reload), camKey(r.rest)]);
  await page.setViewportSize({ width: Math.round(w * 0.72), height: Math.round(h * 0.82) }); await sleep(2600);
  r.resized = await M(page, "frame");
  check(tag, "redimensionado sem corte", !r.resized.cutTop && !r.resized.cutBottom && !r.resized.cutSide, r.resized.ndc);
  await page.setViewportSize({ width: w, height: h }); await sleep(2800);
  r.restored = await M(page, "frame");
  check(tag, "volta ao tamanho original igual", camKey(r.restored) === camKey(r.rest), [camKey(r.restored), camKey(r.rest)]);
  r.errors = errors;
  check(tag, "0 erros de console", errors.length === 0, errors.slice(0, 3));
  console.log(tag, JSON.stringify({ rest: r.rest.ndc, demo: r.demoFwd, order: r.presetOrder }));
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${OUT}/medicoes/enquadramento-${list.map((x) => x.join("x")).join("_")}.json`, JSON.stringify({ base: BASE, fails, R }, null, 1));
console.log(fails.length ? `FALHAS (${fails.length}):\n` + fails.map((f) => `- ${f.tag} · ${f.name} · ${JSON.stringify(f.detail)}`).join("\n") : "PASS: enquadramento");
process.exit(fails.length ? 1 : 0);
