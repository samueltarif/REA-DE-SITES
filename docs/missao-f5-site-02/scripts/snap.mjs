// Capturas por posicao de historia. uso: node snap.mjs <pasta> <pc|tab|cel> <s1,s2,...|intro> [porta] [rm]
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)(RAIZ + "/premium-web-lab/node_modules/playwright");
const [out, dev, list, port = "3151", rm] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const V = { pc: [1440, 900], tab: [820, 1180], cel: [390, 844] }[dev];
const b = await chromium.launch({ args: ["--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
const c = await b.newContext({ viewport: { width: V[0], height: V[1] }, isMobile: dev === "cel", hasTouch: dev !== "pc", reducedMotion: rm ? "reduce" : "no-preference" });
const p = await c.newPage();
p.on("console", (m) => ["error", "warning"].includes(m.type()) && console.log(m.type(), m.text().slice(0, 900)));
p.on("pageerror", (e) => console.log("PAGEERROR", e.message.slice(0, 900)));
await p.goto(`http://localhost:${port}/industrial`, { waitUntil: "load", timeout: 120000 });
const t0 = Date.now();
await p.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 90000 });
if (list === "intro") {
  for (let i = 0; i < 9; i++) { await p.screenshot({ path: `${out}/${dev}-intro-${i}.png` }); await p.waitForTimeout(350); }
} else {
  await p.waitForFunction(() => window.__industrial?.intro >= 1, null, { timeout: 30000 });
  for (const s of list.split(",").map(Number)) {
    await p.evaluate((s) => {
      const els = ["presenca", "materia", "gesto", "orvalho", "congelamento", "menos-196", "interior", "fluxo", "anatomia", "retorno", "dados", "contato"].map((i) => document.getElementById(i));
      const i = Math.min(11, Math.floor(s)), r = els[i].getBoundingClientRect();
      window.scrollTo(0, r.top + scrollY + (s - i) * r.height);
    }, s);
    await p.waitForFunction(() => Math.abs(window.__industrial.s - window.__industrial.target) < 0.004, null, { timeout: 30000 }).catch(() => console.log("nao assentou", s));
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${out}/${dev}-${s.toFixed(2)}.png` });
  }
}
console.log("ok", Date.now() - t0, "ms", JSON.stringify(await p.evaluate(() => window.__industrial)));
await b.close();
