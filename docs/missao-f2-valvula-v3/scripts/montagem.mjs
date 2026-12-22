// M-F2: 20 montagens/desmontagens reais do laboratorio (navegacao interna do Next, mesma aba) e 20 trocas de GLB no mesmo Canvas.
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)(RAIZ + "/premium-web-lab/node_modules/playwright");
const BASE = process.env.BASE || "http://127.0.0.1:3150", OUT = RAIZ + "/docs/missao-f2-valvula-v3/evidencias";
const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11", "--js-flags=--expose-gc", "--enable-precise-memory-info"] });
const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const erros = [];
p.on("pageerror", (e) => erros.push(String(e))); p.on("console", (m) => { if (m.type() === "error" || /context/i.test(m.text())) erros.push(m.text()); });
await p.addInitScript(() => { window.__R = []; const t = new EventTarget(); t.addEventListener("observe", (e) => { if (e.detail?.isWebGLRenderer) window.__R.push(new WeakRef(e.detail)); }); window.__THREE_DEVTOOLS__ = t; });
await p.goto(BASE + "/lab/criogenico"); 
const pronto = () => p.waitForFunction(() => document.body.dataset.cryoReady === "1", null, { timeout: 120000 }).then(() => p.waitForTimeout(3500));
const ler = () => p.evaluate(() => { window.gc?.(); const v = window.__R.map((r) => r.deref()).filter(Boolean); const g = v[v.length - 1]; return { vivos: v.length, ativos: v.filter((x) => !x.getContext().isContextLost()).length, geometrias: g.info.memory.geometries, texturas: g.info.memory.textures, programas: g.info.programs.length, heapMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) }; });
await pronto(); const rota = [await ler()];
for (let i = 0; i < 20; i++) {
  await p.evaluate(() => window.next.router.push("/lab/rendering")); await p.waitForFunction(() => !document.body.dataset.cryoReady); await p.waitForTimeout(900);
  await p.evaluate(() => window.next.router.push("/lab/criogenico")); await pronto(); rota.push(await ler());
}
console.table(rota); const troca = [];
const opt = await p.evaluate(() => [...document.querySelectorAll("aside button")].map((x) => x.textContent));
for (let i = 0; i < 20; i++) for (const n of ["Celular", "Desktop"]) { const q = p.locator("aside button", { hasText: n }).first(); if (!(await q.count())) break; await q.click(); await p.waitForTimeout(1600); if (n === "Desktop") troca.push(await ler()); }
console.table(troca); if (!troca.length) console.log(opt);
fs.writeFileSync(OUT + "/montagem.json", JSON.stringify({ rota, troca, erros }, null, 1)); console.log("erros", erros); await b.close();

