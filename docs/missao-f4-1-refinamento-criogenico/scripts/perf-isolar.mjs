// Isola o custo de cada camada do gelo no close congelado (cascas, cristais, névoa, fluxo).
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");
const BASE = process.argv[2] || "http://127.0.0.1:3150";
const b = await chromium.launch({ headless: true, args: ["--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.addInitScript(() => {
  window.__scenes = [];
  const t = new EventTarget();
  t.addEventListener("observe", (e) => { if (e.detail && e.detail.isScene) window.__scenes.push(e.detail); });
  window.__THREE_DEVTOOLS__ = t;
});
await page.goto(`${BASE}/lab/criogenico`);
await page.waitForFunction(() => document.body.dataset.cryoReady === "1", null, { timeout: 60000 });
const click = (t) => page.evaluate((t) => { const x = [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === t); x && x.click(); }, t);
await page.evaluate(() => { const r = document.querySelectorAll('input[type=range]')[1]; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(r, "0.95"); r.dispatchEvent(new Event("input", { bubbles: true })); r.dispatchEvent(new Event("change", { bubbles: true })); });
await click("Ambiente Criogênico Escuro"); await click("Corpo CF8 e placa");
await page.waitForTimeout(10000);
const fps = () => page.evaluate(() => new Promise((res) => { const ts = []; const f = (t) => { ts.push(t); if (ts.length < 240) requestAnimationFrame(f); else { const d = ts.slice(1).map((v, i) => v - ts[i]); res(+(1000 / (d.reduce((a, c) => a + c, 0) / d.length)).toFixed(1)); } }; requestAnimationFrame(f); }));
const hide = (kind) => page.evaluate((kind) => {
  const s = window.__scenes.map((x) => { let c = 0; x.traverse(() => c++); return [c, x]; }).sort((a, b) => b[0] - a[0])[0][1]; let n = 0;
  s.traverse((o) => {
    const isShell = /__geada/.test(o.name), isCrys = o.isInstancedMesh && o.userData.frostShell;
    const isMist = o.isMesh && o.geometry && o.geometry.isInstancedBufferGeometry;
    if ((kind === "cascas" && isShell) || (kind === "cristais" && isCrys) || (kind === "nevoa" && isMist)) { o.layers.disable(0); n++; }
  });
  return n;
}, kind);
console.log(JSON.stringify(await page.evaluate(() => window.__cryoDpr)));
console.log("tudo (estável, 10 s)", await fps(), "dpr", await page.evaluate(() => document.querySelector("canvas").width / document.querySelector("canvas").clientWidth));
for (const k of ["nevoa", "cristais", "cascas"]) { const n = await hide(k); console.log("sem", k, n, await fps()); }
const info = await page.evaluate(() => { const s = window.__scenes.map((x) => { let c = 0; x.traverse(() => c++); return [c, x]; }).sort((a, b) => b[0] - a[0])[0][1]; let m = 0; s.traverse((o) => o.isMesh && m++); return { meshes: m, dpr: devicePixelRatio, canvas: [document.querySelector("canvas").width, document.querySelector("canvas").height] }; });
console.log(JSON.stringify(info));
await b.close();
