// Quadros reais por cena durante a rolagem continua. ANTIGO=1 usa os GLBs da v3 no mesmo codigo. uso: node perf-ab.mjs <pc|cel|tab> [porta] [rodadas] [saida.json]
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)(RAIZ + "/premium-web-lab/node_modules/playwright");
const [dev = "pc", port = "3150", runs = "1", out] = process.argv.slice(2);
const V = { pc: [1440, 900], tab: [820, 1180], cel: [390, 844] }[dev];
const all = [];
for (let r = 0; r < +runs; r++) {
  const b = await chromium.launch({ headless: true, args: ["--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
  const c = await b.newContext({ viewport: { width: V[0], height: V[1] }, deviceScaleFactor: dev === "cel" ? 2 : 1, isMobile: dev === "cel", hasTouch: dev !== "pc" });
  const p = await c.newPage();
  if (process.env.ANTIGO) await p.route(/s-tarif-industrial-(desktop|mobile)\.glb/, (q) => q.fulfill({ path: RAIZ + "/premium-react-engine/public/models/s-tarif-criogenico/s-tarif-criogenico-" + (q.request().url().includes("desktop") ? "desktop" : "mobile") + ".glb", contentType: "model/gltf-binary" }));
  const t0 = Date.now();
  await p.goto(`http://127.0.0.1:${port}/industrial`);
  await p.waitForFunction(() => window.__industrial, null, { timeout: 60000 });
  await p.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 60000 });
  const cortina = Date.now() - t0;
  await p.waitForFunction(() => window.__industrial.intro >= 1, null, { timeout: 30000 });
  const abertura = Date.now() - t0 - cortina;
  const res = await p.evaluate(async () => {
    const H = document.documentElement.scrollHeight - innerHeight, dur = 45000, by = {};
    const t0 = performance.now(); let last = t0;
    await new Promise((done) => {
      const f = (now) => {
        const dt = now - last; last = now;
        const k = Math.min(1, (now - t0) / dur);
        scrollTo(0, H * k);
        (by[Math.floor(window.__industrial.s)] ??= []).push(dt);
        k < 1 ? requestAnimationFrame(f) : done();
      };
      requestAnimationFrame(f);
    });
    const q = (a, x) => a.sort((m, n) => m - n)[Math.floor((a.length - 1) * x)];
    const o = {};
    for (const [k, a] of Object.entries(by)) { const med = q(a, 0.5); o[k] = { n: a.length, fpsMed: +(1000 / med).toFixed(1), p95: +q(a, 0.95).toFixed(1), max: +a[a.length - 1].toFixed(0) }; }
    return { cenas: o, dpr: window.__frameGovernor };
  });
  all.push({ cortina, abertura, ...res });
  console.log(dev, "rodada", r + 1, "cortina", cortina, "abertura", abertura, JSON.stringify(res.dpr));
  console.log(Object.entries(res.cenas).map(([k, v]) => `${+k + 1}: ${v.fpsMed} fps p95 ${v.p95} max ${v.max}`).join(" | "));
  await b.close();
}
if (out) fs.writeFileSync(out, JSON.stringify(all, null, 1));
