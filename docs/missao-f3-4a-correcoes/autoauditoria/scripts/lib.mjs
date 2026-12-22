// Auditoria F3 (Claude Code) — utilitários Playwright isolados. Não altera o motor.
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
const require = createRequire(RAIZ + "/premium-web-lab/package.json");
const { chromium } = require("playwright");

export const BASE = process.env.AUD_URL || "http://127.0.0.1:3140/lab/vitaminas";
export const OUT = RAIZ + "/docs/missao-f3-4a-correcoes/autoauditoria"; // única mudança: pasta de saída

// Captura renderer/cenas pelo gancho oficial __THREE_DEVTOOLS__ e registra o tempo de cada quadro.
const INIT = () => {
  const seen = [];
  const hook = new EventTarget();
  hook.addEventListener("observe", (e) => seen.push(e.detail));
  window.__THREE_DEVTOOLS__ = hook;
  window.__aud = { seen, frames: [], rec: false };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) =>
    raf((t) => {
      // um registro por quadro: vários callbacks no mesmo quadro recebem o mesmo t
      if (window.__aud.rec && t !== window.__aud.lastT) { window.__aud.lastT = t; window.__aud.frames.push(t); }
      cb(t);
    });
};

export async function launch({ gpu = true } = {}) {
  const args = gpu
    ? ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"]
    : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
  return chromium.launch({ channel: "chromium", headless: true, args });
}

export async function open(browser, { width = 1440, height = 900, mobile = false, reducedMotion = "no-preference" } = {}) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion,
  });
  await ctx.addInitScript(INIT);
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  const t0 = Date.now();
  await page.goto(BASE, { waitUntil: "load" });
  await waitModel(page);
  return { ctx, page, errors, loadMs: Date.now() - t0 };
}

export async function waitModel(page, timeout = 60000) {
  await page.waitForFunction(
    () => window.__aud.seen.some((o) => o.isScene && o.getObjectByName && o.getObjectByName("Pivot_Tampa_Rosca")),
    null,
    { timeout },
  );
}

// Executa no navegador: localiza renderer, cena com o produto, câmera e canvas.
export const CTX_FN = `(() => {
  const s = window.__aud.seen;
  const scene = [...s].reverse().find((o) => o.isScene && o.getObjectByName && o.getObjectByName("Pivot_Tampa_Rosca"));
  const gl = [...s].reverse().find((o) => o.isWebGLRenderer || (o.info && o.domElement));
  let cam = null;
  return { scene, gl };
})()`;

export async function clickText(page, text, exact = true) {
  await page.getByRole("button", { name: text, exact }).first().click();
}

export async function openPanel(page) {
  const b = page.getByRole("button", { name: "Abrir Controles 3D" });
  if (await b.count()) await b.first().click();
}

export async function startRec(page) {
  await page.evaluate(() => { window.__aud.frames = []; window.__aud.rec = true; });
}

export async function stopRec(page) {
  const f = await page.evaluate(() => { window.__aud.rec = false; return window.__aud.frames; });
  return frameStats(f);
}

export function frameStats(ts) {
  const d = [];
  for (let i = 1; i < ts.length; i++) d.push(ts[i] - ts[i - 1]);
  if (!d.length) return null;
  const s = [...d].sort((a, b) => a - b);
  const pct = (p) => s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))];
  const total = ts[ts.length - 1] - ts[0];
  return {
    frames: d.length,
    seconds: +(total / 1000).toFixed(2),
    fpsAvg: +((d.length / total) * 1000).toFixed(1),
    fpsMin1s: null,
    p50: +pct(50).toFixed(1), p95: +pct(95).toFixed(1), p99: +pct(99).toFixed(1),
    max: +s[s.length - 1].toFixed(1),
    over50: d.filter((x) => x > 50).length,
    over100: d.filter((x) => x > 100).length,
    worstWindowFps: worstWindow(ts),
  };
}

function worstWindow(ts) {
  let worst = Infinity;
  for (let i = 0, j = 0; i < ts.length; i++) {
    while (j < ts.length && ts[j] - ts[i] < 1000) j++;
    if (j >= ts.length) break;
    worst = Math.min(worst, j - i - 1);
  }
  return worst === Infinity ? null : worst;
}

export async function rendererInfo(page) {
  return page.evaluate(() => {
    const s = window.__aud.seen;
    const gl = [...s].reverse().find((o) => o.info && o.domElement);
    const ctx = gl.getContext();
    const ext = ctx.getExtension("WEBGL_debug_renderer_info");
    return {
      gpu: ext ? ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "n/d",
      calls: gl.info.render.calls, triangles: gl.info.render.triangles,
      geometries: gl.info.memory.geometries, textures: gl.info.memory.textures,
      programs: gl.info.programs ? gl.info.programs.length : null,
      antialias: ctx.getContextAttributes().antialias,
      exposure: gl.toneMappingExposure, pixelRatio: gl.getPixelRatio(),
      shadows: gl.shadowMap.enabled,
      heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null,
    };
  });
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
