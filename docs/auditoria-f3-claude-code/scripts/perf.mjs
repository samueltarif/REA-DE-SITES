// Desempenho real: execução a frio x a quente, ociosa x demonstração, picos ao trocar iluminação/variante.
// Uso: node perf.mjs [gpu|swiftshader] [larguraxaltura ...]
import fs from "node:fs";
import { launch, open, clickText, sleep, startRec, stopRec, rendererInfo, OUT, BASE } from "./lib.mjs";

const mode = process.argv[2] || "gpu";
const list = (process.argv.slice(3).length ? process.argv.slice(3) : ["1920x1080", "1440x900", "1366x768", "768x1024", "390x844", "360x800"])
  .map((s) => s.split("x").map(Number));
const IDLE = mode === "gpu" ? 8000 : 6000;
const R = { mode, note: "390/360 = emulação de viewport móvel sobre a mesma GPU de desktop; não representa aparelho físico.", runs: {} };

async function measure(page, label, out) {
  const panelOpen = await page.getByRole("button", { name: "Ocultar", exact: true }).count();
  if (panelOpen) await clickText(page, "Ocultar");
  await sleep(500);
  await startRec(page); await sleep(IDLE); out[`${label}-ocioso`] = await stopRec(page);
  await clickText(page, "Abrir Controles 3D");
  await startRec(page); await clickText(page, "Reiniciar"); await sleep(7500); out[`${label}-demonstracao`] = await stopRec(page);
  await startRec(page); await clickText(page, "Violeta"); await sleep(3000); out[`${label}-troca-violeta`] = await stopRec(page);
  await startRec(page); await clickText(page, "Lavanda"); await sleep(3000); out[`${label}-volta-lavanda`] = await stopRec(page);
  await startRec(page); await page.getByRole("button", { name: /^Master Web/ }).click(); await sleep(6000); out[`${label}-troca-master`] = await stopRec(page);
  out[`${label}-renderer`] = await rendererInfo(page);
}

for (const [w, h] of list) {
  const browser = await launch({ gpu: mode === "gpu" });
  const out = {};
  const t0 = Date.now();
  const { page, ctx, errors, loadMs } = await open(browser, { width: w, height: h, mobile: w < 640 });
  out.frioCarregamentoMs = loadMs;
  out.frioPrimeiroQuadroMs = Date.now() - t0;
  await startRec(page); await sleep(4000); out["frio-primeiros-4s"] = await stopRec(page);
  await measure(page, "frio", out);
  const t1 = Date.now();
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(() => window.__aud.seen.some((o) => o.isScene && o.getObjectByName("Pivot_Tampa_Rosca")), null, { timeout: 60000 });
  out.quenteCarregamentoMs = Date.now() - t1;
  await startRec(page); await sleep(4000); out["quente-primeiros-4s"] = await stopRec(page);
  await measure(page, "quente", out);
  out.errors = errors;
  R.runs[`${w}x${h}`] = out;
  console.log(`${w}x${h}`, JSON.stringify({ frio: out["frio-ocioso"], demo: out["frio-demonstracao"], violeta: out["frio-troca-violeta"], q: out["quente-ocioso"] }));
  await ctx.close(); await browser.close();
}
fs.writeFileSync(`${OUT}/medicoes/desempenho-${mode}.json`, JSON.stringify(R, null, 1));
