// Auditoria independente M-F1 (Claude Code) — medição de rolagem em GPU física.
// Uso: node medir-rolagem.mjs <url> <saida.json>
// Cenários: primeira navegação (navegador novo = caches HTTP e de shaders vazios),
// segunda passada na mesma página (programas já compilados) e recarga com caches aquecidos.
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const require = createRequire(RAIZ + "/premium-web-lab/package.json");
const { chromium } = require("playwright");

const url = process.argv[2] ?? "http://127.0.0.1:3120/";
const out = process.argv[3] ?? "medicao.json";
const ARGS = ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu-rasterization"];

// Instrumenta WebGL: tempo gasto em compilação/link de shaders e upload de texturas, com carimbo.
const instrument = () => {
  window.__gl = [];
  const wrap = (proto, name, kind) => {
    const orig = proto[name];
    proto[name] = function (...a) {
      const t0 = performance.now();
      const r = orig.apply(this, a);
      const dt = performance.now() - t0;
      if (kind !== "param" || a[1] === 0x8b82) window.__gl.push({ k: kind, t: t0, d: dt });
      return r;
    };
  };
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!C) continue;
    wrap(C.prototype, "compileShader", "compile");
    wrap(C.prototype, "linkProgram", "link");
    wrap(C.prototype, "getProgramParameter", "param");
    wrap(C.prototype, "texImage2D", "tex");
  }
  window.__lt = [];
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) window.__lt.push({ t: e.startTime, d: e.duration });
    }).observe({ type: "longtask", buffered: true });
  } catch {}
};

async function startFrames(page) {
  await page.evaluate(() => {
    window.__fr = [];
    window.__run = true;
    const loop = (t) => {
      window.__fr.push({ t, y: window.scrollY });
      if (window.__run) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
}

// Rolagem contínua baseada em tempo (não acoplada ao quadro): px por tick de 16 ms.
async function scrollPass(page, dir, pxPerTick) {
  await page.evaluate(
    ({ dir, px }) =>
      new Promise((res) => {
        const max = document.documentElement.scrollHeight - innerHeight;
        const id = setInterval(() => {
          window.scrollBy(0, dir * px);
          const y = window.scrollY;
          if ((dir > 0 && y >= max - 1) || (dir < 0 && y <= 0)) {
            clearInterval(id);
            setTimeout(res, 1500);
          }
        }, 16);
      }),
    { dir, px: pxPerTick },
  );
}

async function collect(page, label) {
  const raw = await page.evaluate(() => {
    window.__run = false;
    return { fr: window.__fr, gl: window.__gl ?? [], lt: window.__lt ?? [], bg: getComputedStyle(document.body).backgroundColor };
  });
  const dts = [];
  const hitches = [];
  for (let i = 1; i < raw.fr.length; i++) {
    const a = raw.fr[i - 1], b = raw.fr[i];
    const dt = b.t - a.t;
    dts.push(dt);
    if (dt > 50) {
      const inWin = (e) => e.t >= a.t - 1 && e.t <= b.t;
      const sum = (k) => +raw.gl.filter((e) => e.k === k && inWin(e)).reduce((s, e) => s + e.d, 0).toFixed(1);
      hitches.push({
        frameMs: +dt.toFixed(1), scrollY: Math.round(a.y),
        glCompileMs: sum("compile"), glLinkMs: sum("link"), glLinkStatusWaitMs: sum("param"), texUploadMs: sum("tex"),
        programsLinked: raw.gl.filter((e) => e.k === "link" && inWin(e)).length,
        longTaskMs: +raw.lt.filter((e) => e.t >= a.t - 50 && e.t <= b.t).reduce((s, e) => s + e.d, 0).toFixed(1),
      });
    }
  }
  const sorted = [...dts].sort((x, y) => x - y);
  const pct = (p) => +sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))].toFixed(1);
  const dur = raw.fr.at(-1).t - raw.fr[0].t;
  return {
    label, frames: dts.length, durationMs: Math.round(dur),
    fpsAvg: +((dts.length * 1000) / dur).toFixed(1),
    frameMsP50: pct(0.5), frameMsP95: pct(0.95), frameMsP99: pct(0.99), frameMsMax: +sorted.at(-1).toFixed(1),
    fpsMinInstant: +(1000 / sorted.at(-1)).toFixed(1),
    framesOver33ms: dts.filter((d) => d > 33.4).length, framesOver50ms: dts.filter((d) => d > 50).length,
    bodyBgAtEnd: raw.bg, hitches,
  };
}

async function resetGl(page) {
  await page.evaluate(() => { window.__gl = []; window.__lt = []; });
}

async function scenario(viewport, mobile) {
  const browser = await chromium.launch({ headless: false, args: ARGS });
  const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  await ctx.addInitScript(instrument);
  const page = await ctx.newPage();
  const renderer = async () => page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl");
    const ext = gl && gl.getExtension("WEBGL_debug_renderer_info");
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "desconhecido";
  });
  const res = { viewport, mobile, runs: [] };
  const t0 = Date.now();
  await page.goto(url, { waitUntil: "load" });
  res.loadMs = Date.now() - t0;
  await page.waitForTimeout(2500);
  res.renderer = await renderer();
  res.glAtLoad = await page.evaluate(() => ({
    programsLinked: window.__gl.filter((e) => e.k === "link").length,
    compileMs: +window.__gl.filter((e) => e.k !== "tex").reduce((s, e) => s + e.d, 0).toFixed(1),
  }));
  // 1) primeira navegação: primeira descida e subida
  for (const [lbl, dir] of [["1a-navegacao-descida", 1], ["1a-navegacao-subida", -1], ["2a-passada-descida", 1], ["2a-passada-subida", -1]]) {
    await resetGl(page); await startFrames(page); await scrollPass(page, dir, 40);
    res.runs.push(await collect(page, lbl));
  }
  // 2) recarga com caches aquecidos (HTTP + cache de programas da GPU do mesmo perfil)
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(2500);
  for (const [lbl, dir] of [["recarga-aquecida-descida", 1], ["recarga-aquecida-subida", -1]]) {
    await resetGl(page); await startFrames(page); await scrollPass(page, dir, 40);
    res.runs.push(await collect(page, lbl));
  }
  await browser.close();
  return res;
}

const result = { url, quando: new Date().toISOString(), ferramenta: "Playwright 1.66 Chromium com janela (GPU física)", cenarios: [] };
result.cenarios.push(await scenario({ width: 1440, height: 900 }, false));
result.cenarios.push(await scenario({ width: 390, height: 844 }, true));
writeFileSync(out, JSON.stringify(result, null, 2));
for (const c of result.cenarios) {
  console.log(`== ${c.viewport.width}x${c.viewport.height} ${c.renderer} carga=${c.loadMs}ms programas na carga=${c.glAtLoad.programsLinked}`);
  for (const r of c.runs) {
    const top = r.hitches.sort((a, b) => b.frameMs - a.frameMs)[0];
    console.log(`${r.label.padEnd(26)} fps=${r.fpsAvg} p95=${r.frameMsP95} max=${r.frameMsMax} >50ms=${r.framesOver50ms} bg=${r.bodyBgAtEnd} pior=${JSON.stringify(top ?? null)}`);
  }
}
