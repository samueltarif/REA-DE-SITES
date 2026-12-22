// M-F4.2 — métricas comparáveis à F4.1 (mesma GPU, 1440×900, DPR 1), em resolução dinâmica e FIXA.
// Uso: node metricas.mjs   (servidor de produção em BASE)
import fs from "node:fs";
import path from "node:path";
import { BASE, chromium, clickText, fps, GPU_ARGS, ready, ROOT, state } from "./lib.mjs";

const SCEN = [
  ["repouso", { cam: "geral" }],
  ["congelada", { cam: "geral", freeze: 1 }],
  ["closeCongeladoEscuro", { cam: "corpo", freeze: 1, light: "escuro" }], // pior caso da F4.1 (51,4 FPS)
  ["macroGeadaRealista", { cam: "macro", freeze: 1, light: "grafite" }],
  ["fluxo", { cam: "corte", cut: true, open: 1 }],
];

async function runDesktop(browser, fixed) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const t0 = Date.now();
  await page.goto(`${BASE}/lab/criogenico${fixed ? "?resolucao=fixa" : ""}`, { waitUntil: "domcontentloaded", timeout: 240000 });
  await ready(page);
  const out = { loadMs: Date.now() - t0 };
  for (const [name, s] of SCEN) {
    await state(page, { ...s, wait: 4000 });
    const f = await fps(page, 4000);
    const info = await page.evaluate(() => window.__cryoInfo);
    out[name] = { ...f, dprFinal: info?.dpr, calls: info?.calls, tris: info?.tris, geometries: info?.geometries, textures: info?.textures, programs: info?.programs };
    console.log(fixed ? "fixa" : "dinamica", name, out[name].fpsMean, "DPR", info?.dpr);
  }
  await clickText(page, "Redefinir");
  await clickText(page, "Reproduzir");
  out.demo = await fps(page, 8000);
  out.gpu = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    const ext = gl && gl.getExtension("WEBGL_debug_renderer_info");
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "?";
  });
  await ctx.close();
  return out;
}

async function runMobile(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/lab/criogenico`, { waitUntil: "domcontentloaded", timeout: 240000 });
  await ready(page);
  const out = { repouso: await fps(page, 3000) };
  await page.screenshot({ path: path.join(ROOT, "capturas", "final", "celular-repouso.png") });
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.textContent.includes("Controles 3D")); b && b.click(); });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const el = document.querySelectorAll('input[type="range"]')[1];
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, "1");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.textContent.includes("Ocultar controles")); b && b.click(); });
  await page.waitForTimeout(4000);
  out.congelada = await fps(page, 3000);
  out.info = await page.evaluate(() => window.__cryoInfo);
  await page.screenshot({ path: path.join(ROOT, "capturas", "final", "celular-congelada.png") });
  await ctx.close();
  return out;
}

fs.mkdirSync(path.join(ROOT, "capturas", "final"), { recursive: true });
const browser = await chromium.launch({ headless: true, args: GPU_ARGS });
const report = { at: new Date().toISOString(), base: BASE, viewport: "1440x900 DPR1 (desktop), 390x844 DPR2 (celular)" };
report.dinamica = await runDesktop(browser, false);
report.fixa = await runDesktop(browser, true);
report.celular = await runMobile(browser);
await browser.close();
fs.writeFileSync(path.join(ROOT, "metricas-f42.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 1));
