// Medição de desempenho do site /vitaminas (M-F3.7) — Chromium headless com GPU Intel (ANGLE D3D11).
// NÃO é medição de aparelho físico: celular = viewport emulada no mesmo computador.
// Uso: node perf.mjs <url> <saida.json> [rotulo]
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");
const [url = "http://127.0.0.1:3143/vitaminas", out = "perf.json", label = "medicao"] = process.argv.slice(2);
const GPU = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-precise-memory-info"];
const hook = () => {
  window.__THREE_DEVTOOLS__ = new EventTarget();
  window.__THREE_DEVTOOLS__.addEventListener("observe", (e) => {
    if (e.detail?.isWebGLRenderer) window.__renderer = e.detail;
    if (e.detail?.isScene) (window.__scenes ||= []).push(e.detail);
  });
};
const VPS = [
  { nome: "computador-1440x900", width: 1440, height: 900 },
  { nome: "celular-390x844 (emulado)", width: 390, height: 844, isMobile: true, hasTouch: true },
];
const stats = (arr) => {
  const s = [...arr].sort((a, b) => a - b);
  const q = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  return { quadros: s.length, mediana_ms: +q(0.5).toFixed(2), p95_ms: +q(0.95).toFixed(2), p99_ms: +q(0.99).toFixed(2), max_ms: +s[s.length - 1].toFixed(1),
    fps_mediano: +(1000 / q(0.5)).toFixed(1), fps_1pct_baixo: +(1000 / q(0.99)).toFixed(1), acima_33ms: s.filter((x) => x > 33.4).length, acima_50ms: s.filter((x) => x > 50).length };
};
const browser = await chromium.launch({ args: GPU });
const result = { rotulo: label, url, data: new Date().toISOString(), ambiente: "Chromium headless, GPU Intel integrada (ANGLE D3D11) — não representa aparelho físico", viewports: {} };
for (const vp of VPS) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
  await ctx.addInitScript(hook);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const t0 = Date.now();
  await page.goto(url, { waitUntil: "domcontentloaded" });
  const dcl = Date.now() - t0;
  await page.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 90000 });
  const loader = Date.now() - t0;
  await page.waitForTimeout(6000);
  const base = await page.evaluate(() => {
    const r = window.__renderer;
    const res = performance.getEntriesByType("resource");
    const sum = (k) => res.reduce((a, e) => a + (e[k] || 0), 0);
    const texBytes = new Map();
    const addTex = (t) => {
      if (!t || texBytes.has(t.uuid)) return;
      const img = t.image || t.source?.data;
      const w = img?.width || (Array.isArray(img) ? img[0]?.width : 0) || 0;
      const h = img?.height || (Array.isArray(img) ? img[0]?.height : 0) || 0;
      const faces = t.isCubeTexture ? 6 : 1;
      const bpp = t.type === 1016 || t.type === 1015 ? 8 : 4; // HalfFloat/Float aproximado
      texBytes.set(t.uuid, w * h * bpp * faces * (t.generateMipmaps ? 1.33 : 1));
    };
    let tris = 0, meshes = 0;
    const cnt = (sc) => { let n = 0; sc.traverse((o) => o.isMesh && n++); return n; };
    const scene = (window.__scenes || []).sort((a, b) => cnt(b) - cnt(a))[0];
    scene?.traverse((o) => {
      if (o.isMesh) {
        meshes++;
        const g = o.geometry;
        tris += (g.index ? g.index.count : g.attributes.position?.count || 0) / 3 * (o.isInstancedMesh ? o.count : 1);
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach((m) => Object.values(m || {}).forEach((v) => v && v.isTexture && addTex(v)));
      }
    });
    addTex(scene?.environment);
    return {
      recursos: res.length,
      transferido_kb: Math.round(sum("transferSize") / 1024),
      decodificado_kb: Math.round(sum("decodedBodySize") / 1024),
      maior_recurso: res.sort((a, b) => b.decodedBodySize - a.decodedBodySize).slice(0, 4).map((e) => `${e.name.split("/").pop()} ${Math.round(e.decodedBodySize / 1024)} kB`),
      heap_js_mb: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null,
      programas: r?.info.programs?.length ?? null,
      geometrias: r?.info.memory.geometries ?? null,
      texturas: r?.info.memory.textures ?? null,
      draw_calls_ultimo_render: r?.info.render.calls ?? null,
      triangulos_ultimo_render: r?.info.render.triangles ?? null,
      triangulos_cena: Math.round(tris),
      malhas: meshes,
      textura_mb_estimada: +([...texBytes.values()].reduce((a, b) => a + b, 0) / 1048576).toFixed(1),
      dpr_canvas: (() => { const c = document.querySelector("canvas"); return c ? +(c.width / c.clientWidth).toFixed(2) : null; })(),
    };
  });
  // Ociosidade: quantos quadros a cena desenha parada por 3 s
  const idle = await page.evaluate(() => new Promise((res) => {
    const r = window.__renderer; const f0 = r?.info.render.frame ?? 0;
    setTimeout(() => res(((r?.info.render.frame ?? 0) - f0) / 3), 3000);
  }));
  // Rolagem contínua pela página inteira (ida e volta), registrando o intervalo entre quadros
  const glide = await page.evaluate(async () => {
    const d = []; let last = performance.now(); let run = true;
    const rec = (now) => { d.push(now - last); last = now; if (run) requestAnimationFrame(rec); };
    requestAnimationFrame(rec);
    const go = (from, to, ms) => new Promise((r) => { const t0 = performance.now(); const st = (now) => { const k = Math.min(1, (now - t0) / ms); window.scrollTo(0, from + (to - from) * k); k < 1 ? requestAnimationFrame(st) : r(); }; requestAnimationFrame(st); });
    const max = document.documentElement.scrollHeight - innerHeight;
    await go(0, max, 22000); await go(max, 0, 14000);
    run = false; return d.slice(3);
  });
  // Rolagem brusca: 40 saltos aleatórios a cada 60 ms
  const jumps = await page.evaluate(async () => {
    const d = []; let last = performance.now(); let run = true;
    const rec = (now) => { d.push(now - last); last = now; if (run) requestAnimationFrame(rec); };
    requestAnimationFrame(rec);
    const max = document.documentElement.scrollHeight - innerHeight;
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 40; i++) { window.scrollTo(0, rnd() * max); await new Promise((r) => setTimeout(r, 60)); }
    window.scrollTo(0, 0); await new Promise((r) => setTimeout(r, 1500));
    run = false; return d.slice(2);
  });
  const progEnd = await page.evaluate(() => window.__renderer?.info.programs?.length ?? null);
  const heapEnd = await page.evaluate(() => (performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null));
  result.viewports[vp.nome] = {
    dom_pronto_ms: dcl, cortina_saiu_ms: loader, ...base, quadros_por_s_ocioso: +idle.toFixed(1),
    rolagem_continua: stats(glide), rolagem_brusca: stats(jumps), programas_ao_final: progEnd, heap_js_final_mb: heapEnd, erros_console: errors.slice(0, 5),
  };
  console.log(vp.nome, JSON.stringify(result.viewports[vp.nome]));
  await ctx.close();
}
await browser.close();
fs.writeFileSync(out, JSON.stringify(result, null, 2));
console.log("ok", out);
