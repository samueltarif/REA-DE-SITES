// M-F4.2 — utilitários de captura do /lab/criogenico (Playwright do premium-web-lab).
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
export const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");
export const ROOT = RAIZ + "/docs/missao-f4-2-geada-realista";
export const BASE = process.env.BASE || "http://127.0.0.1:3150";
export const GPU_ARGS = ["--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"];

export const LIGHT = { claro: "Branco Gelo", titanio: "Cinza Titânio", escuro: "Criogênico Escuro", grafite: "Estúdio Grafite" };
export const CAM = { geral: "Vista geral", referencia: "Ângulo da referência", corpo: "Corpo fundido CF8", corte: "Corte interno",
  castelo: "Castelo bronze", volante: "Volante e gaxeta", macro: "Macro Geada Realista" };

export async function fps(page, ms = 3000) {
  return page.evaluate((dur) => new Promise((resolve) => {
    const times = []; let last = performance.now(); const end = last + dur;
    function step(now) {
      times.push(now - last); last = now;
      if (now < end) requestAnimationFrame(step);
      else {
        const s = [...times].sort((a, b) => a - b); const med = s[Math.floor(s.length / 2)] || 16.7;
        const mean = times.reduce((a, b) => a + b, 0) / times.length;
        resolve({ frames: times.length, fpsMedian: Math.round(1000 / med), fpsMean: +(1000 / mean).toFixed(1),
          p95Ms: +s[Math.floor(s.length * 0.95)].toFixed(1), gt33ms: times.filter((x) => x > 33.4).length });
      }
    }
    requestAnimationFrame(step);
  }), ms);
}

export async function clickText(page, label) {
  const b = page.locator("aside button", { hasText: label }).first();
  if (await b.count()) { await b.click(); return true; }
  return false;
}

export async function setRange(page, idx, v) {
  await page.evaluate(([i, val]) => {
    const el = document.querySelectorAll('aside input[type="range"]')[i];
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(el, String(val));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, [idx, v]);
}

async function toggle(page, label, want) {
  const b = page.locator("aside button", { hasText: label }).first();
  if (!(await b.count())) return;
  const on = /bg-sky-700/.test((await b.getAttribute("class")) || "");
  if (on !== want) await b.click();
}

export async function ready(page) {
  await page.waitForFunction(() => document.body.dataset.cryoReady === "1", null, { timeout: 120000 });
  await page.waitForTimeout(2000);
}

export async function state(page, s) {
  await clickText(page, "Redefinir");
  await page.waitForTimeout(300);
  await clickText(page, LIGHT[s.light || "claro"]);
  await setRange(page, 0, s.open ?? 0);
  await setRange(page, 1, s.freeze ?? 0);
  if (s.thaw) await setRange(page, 2, s.thaw);
  await toggle(page, "Corte longitudinal", !!s.cut);
  await toggle(page, "Vista explodida", !!s.explode);
  await clickText(page, CAM[s.cam || "geral"]);
  await page.waitForTimeout(s.wait ?? 3500);
}

export async function shot(page, file) {
  await page.addStyleTag({ content: "aside,[class*=\"md:max-w-[300px]\"]{opacity:0!important;visibility:hidden!important;transition:none!important}" }).catch(() => {});
  await page.locator("canvas").first().screenshot({ path: file });
  await page.evaluate(() => document.querySelectorAll("style").forEach((s) => { if (s.textContent.includes("opacity:0!important")) s.remove(); }));
}

export async function openLab(browser, viewport = { width: 1440, height: 900 }, extra = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, ...extra });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(`${BASE}/lab/criogenico`, { waitUntil: "domcontentloaded", timeout: 240000 });
  await ready(page);
  return { ctx, page, errors };
}
