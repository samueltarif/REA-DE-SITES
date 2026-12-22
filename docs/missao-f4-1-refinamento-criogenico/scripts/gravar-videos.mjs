// Grava a demonstração automática completa (desktop 1440×900 e celular 390×844) em WebM.
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "module";
import fs from "fs";
import path from "path";
const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");
const BASE = process.argv[2] || "http://127.0.0.1:3150";
const OUT = path.resolve(path.dirname(decodeURIComponent(new URL(import.meta.url).pathname).replace(/^\/(\w:)/, "$1")), "..", "videos");
const b = await chromium.launch({ headless: true, args: ["--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
async function rec(name, opts, prep) {
  const ctx = await b.newContext({ ...opts, recordVideo: { dir: OUT, size: opts.viewport } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/lab/criogenico`);
  await page.waitForFunction(() => document.body.dataset.cryoReady === "1", null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  await prep(page);
  await page.waitForTimeout(26000);
  const v = page.video();
  await ctx.close();
  const p = await v.path();
  const dest = path.join(OUT, `${name}.webm`);
  fs.renameSync(p, dest);
  console.log("ok", dest, fs.statSync(dest).size);
}
const click = (page, t) => page.evaluate((t) => { const x = [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === t); x && x.click(); }, t);
await rec("demo-desktop", { viewport: { width: 1440, height: 900 } }, async (p) => { await click(p, "Reproduzir"); });
await rec("demo-celular", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, async (p) => { await click(p, "Reproduzir"); });
await b.close();
