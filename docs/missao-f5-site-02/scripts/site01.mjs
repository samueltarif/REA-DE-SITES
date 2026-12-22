// Capturas do Site 01 (regressao). uso: node site01.mjs <pasta>
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module"; const { chromium } = createRequire(import.meta.url)(RAIZ + "/premium-web-lab/node_modules/playwright");
const out = process.argv[2]; const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
for (const [n, w, h] of [["pc", 1440, 900], ["cel", 390, 844]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", isMobile: n === "cel", hasTouch: n === "cel" }); const p = await c.newPage();
  await p.goto("http://127.0.0.1:3150/vitaminas"); await p.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 60000 }); await p.waitForTimeout(1500);
  const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (let i = 0; i <= 6; i++) { await p.evaluate((y) => window.scrollTo(0, y), (H * i) / 6); await p.waitForTimeout(1800); await p.screenshot({ path: `${out}/${n}-${i}.png` }); }
  await c.close();
}
await b.close();
