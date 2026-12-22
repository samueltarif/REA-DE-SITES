// M-F4.1 — capturas comparáveis (antes/depois) e métricas do /lab/criogenico.
// Uso: node capturar.mjs <rotulo> [baseUrl]   ex.: node capturar.mjs antes http://127.0.0.1:3147
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");

const LABEL = process.argv[2] || "depois";
const BASE = process.argv[3] || "http://127.0.0.1:3150";
const ROOT = RAIZ + "/docs/missao-f4-1-refinamento-criogenico";
const OUT = path.join(ROOT, "capturas", LABEL);
fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;

const LIGHT = { claro: ["Branco Gelo", "Estúdio Branco Gelo"], titanio: ["Estúdio Perolado", "Estúdio Cinza Titânio"], escuro: ["Câmara Criogênica", "Ambiente Criogênico Escuro"] };
const CAM = { geral: "Vista geral", placa: "Corpo CF8 e placa", corte: "Corte interno", castelo: "Castelo bronze", volante: "Volante e gaxeta", referencia: "Ângulo da referência" };

async function fps(page, ms = 2500) {
  return page.evaluate((dur) => new Promise((resolve) => {
    const times = []; let last = performance.now(); const end = last + dur;
    function step(now) {
      times.push(now - last); last = now;
      if (now < end) requestAnimationFrame(step);
      else {
        const s = [...times].sort((a, b) => a - b); const med = s[Math.floor(s.length / 2)] || 16.7;
        const mean = times.reduce((a, b) => a + b, 0) / times.length;
        resolve({ frames: times.length, fpsMedian: Math.round(1000 / med), fpsMean: +(1000 / mean).toFixed(1), p95Ms: +s[Math.floor(s.length * 0.95)].toFixed(1), gt33ms: times.filter((x) => x > 33.4).length, gt50ms: times.filter((x) => x > 50).length });
      }
    }
    requestAnimationFrame(step);
  }), ms);
}

async function clickText(page, labels) {
  for (const l of [].concat(labels)) {
    const b = page.locator("aside button", { hasText: l }).first();
    if (await b.count()) { await b.click(); return true; }
  }
  return false;
}

async function setRange(page, idx, v) {
  await page.evaluate(([i, val]) => {
    const el = document.querySelectorAll('aside input[type="range"]')[i];
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(el, String(val));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, [idx, v]);
}

async function isOn(page, label) {
  const b = page.locator("aside button", { hasText: label }).first();
  if (!(await b.count())) return false;
  const cls = (await b.getAttribute("class")) || "";
  return /bg-sky-700/.test(cls);
}

async function toggle(page, label, want) {
  if ((await isOn(page, label)) !== want) await clickText(page, label);
}

async function ready(page) {
  await page.waitForFunction(() => document.body.dataset.cryoReady === "1", null, { timeout: 60000 });
  await page.waitForTimeout(1500);
}

async function state(page, s) {
  await clickText(page, "Redefinir");
  await page.waitForTimeout(300);
  await clickText(page, LIGHT[s.light || "claro"]);
  await setRange(page, 0, s.open ?? 0);
  await setRange(page, 1, s.freeze ?? 0);
  await toggle(page, "Corte longitudinal", !!s.cut);
  await toggle(page, "Vista explodida", !!s.explode);
  await clickText(page, CAM[s.cam || "geral"]) || (await clickText(page, CAM.geral));
  await page.waitForTimeout(s.wait ?? 2600);
}

async function shot(page, name) {
  const stage = page.locator("canvas").first();
  await page.addStyleTag({ content: "aside,[class*=\"md:max-w-[300px]\"]{opacity:0!important;visibility:hidden!important;transition:none!important}" }).catch(() => {});
  await stage.screenshot({ path: path.join(OUT, `${name}.png`) });
  await page.evaluate(() => document.querySelectorAll("style").forEach((s) => { if (s.textContent.includes("opacity:0!important")) s.remove(); }));
}

const SHOTS = [
  ["01-valvula-completa", { cam: "geral" }],
  ["02-angulo-referencia", { cam: "referencia" }],
  ["03-corpo-fundido", { cam: "placa", light: "titanio" }],
  ["04-castelo-parafusos", { cam: "castelo" }],
  ["05-volante", { cam: "volante" }],
  ["06-materiais-metalicos", { cam: "castelo", light: "titanio" }],
  ["07-congelamento-inicial", { cam: "geral", freeze: 0.3, wait: 3500 }],
  ["08-congelamento-intermediario", { cam: "geral", freeze: 0.6, wait: 3500 }],
  ["09-congelamento-maximo", { cam: "geral", freeze: 0.95, wait: 3500 }],
  ["10-macro-cristais", { cam: "placa", freeze: 0.95, light: "escuro", wait: 3500 }],
  ["11-nevoa-criogenica", { cam: "geral", freeze: 0.95, light: "escuro", wait: 4000 }],
  ["12-fluxo-interno", { cam: "corte", cut: true, open: 1, wait: 3000 }],
  ["13-corte-longitudinal", { cam: "corte", cut: true, open: 0, freeze: 0.6, wait: 3500 }],
  ["14-vista-explodida", { cam: "geral", explode: true, wait: 3500 }],
  ["15-gelo-fundo-claro-macro", { cam: "castelo", freeze: 0.95, wait: 3500 }],
];

async function run() {
  const browser = await chromium.launch({ headless: true, args: ["--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
  const report = { label: LABEL, base: BASE, at: new Date().toISOString(), desktop: {}, mobile: {}, errors: [] };
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => report.errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") report.errors.push(m.text()); });
  const t0 = Date.now();
  await page.goto(`${BASE}/lab/criogenico`, { waitUntil: "domcontentloaded" });
  await ready(page);
  report.desktop.loadMs = Date.now() - t0;
  report.gpu = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    const ext = gl && gl.getExtension("WEBGL_debug_renderer_info");
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "?";
  });
  for (const [name, s] of SHOTS) {
    if (ONLY && !ONLY.some((o) => name.startsWith(o))) continue;
    await state(page, s);
    await shot(page, name);
    console.log("ok", name);
  }
  if (process.env.MACRO) {
    await state(page, { cam: "placa", freeze: 0.95, light: "escuro", wait: 3500 });
    console.log("macroCongelada", JSON.stringify(await fps(page)));
  }
  if (!ONLY) {
    await state(page, { cam: "geral" });
    report.desktop.repouso = await fps(page);
    await state(page, { cam: "geral", freeze: 0.95, wait: 3500 });
    report.desktop.congelada = await fps(page);
    await state(page, { cam: "placa", freeze: 0.95, light: "escuro", wait: 3500 });
    report.desktop.macroCongelada = await fps(page);
    await state(page, { cam: "corte", cut: true, open: 1 });
    report.desktop.fluxo = await fps(page);
    await clickText(page, "Redefinir");
    await clickText(page, "Reproduzir");
    report.desktop.demo = await fps(page, 6000);
  }
  await ctx.close();

  if (!ONLY) {
    const m = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const mp = await m.newPage();
    mp.on("pageerror", (e) => report.errors.push("mobile: " + String(e)));
    const t1 = Date.now();
    await mp.goto(`${BASE}/lab/criogenico`, { waitUntil: "domcontentloaded" });
    await ready(mp);
    report.mobile.loadMs = Date.now() - t1;
    report.mobile.repouso = await fps(mp);
    await mp.screenshot({ path: path.join(OUT, "16-celular-repouso.png") });
    await mp.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.textContent.includes("Controles 3D")); b && b.click(); });
    await mp.waitForTimeout(500);
    await setRange(mp, 1, 0.95);
    await mp.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.textContent.includes("Ocultar controles")); b && b.click(); });
    await mp.waitForTimeout(3500);
    report.mobile.congelada = await fps(mp);
    await mp.screenshot({ path: path.join(OUT, "17-celular-congelada.png") });
    await m.close();
  }
  await browser.close();
  if (!ONLY) fs.writeFileSync(path.join(ROOT, `metricas-${LABEL}.json`), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}

run().catch((e) => { console.error(e); process.exit(1); });
