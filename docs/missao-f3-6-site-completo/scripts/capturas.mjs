// Capturas do site /vitaminas em computador e celular por posição de rolagem (M-F3.6).
// Uso: node capturas.mjs <url> <pasta-saida> [desktop|mobile|todos] [prefixo]
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");
const [url = "http://127.0.0.1:3142/vitaminas", out = ".", which = "todos", prefix = ""] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const SHOTS = [
  ["inicio", 0], ["frasco", 0], ["ritual", 0.0], ["ritual", 0.33], ["ritual", 0.62],
  ["composicao", 0], ["sensorial", 0], ["gomas", 0], ["adquirir", 0], ["duvidas", 0], ["final", 0], ["rodape", 0],
];
const VPS = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } };
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const report = {};
for (const [name, vp] of Object.entries(VPS)) {
  if (which !== "todos" && which !== name) continue;
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor ?? 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 60000 });
  await page.waitForTimeout(3200);
  let i = 0;
  for (const [id, frac] of SHOTS) {
    await page.evaluate(([id, frac]) => {
      const el = id === "rodape" ? document.querySelector("footer") : document.getElementById(id);
      const top = el.getBoundingClientRect().top + window.scrollY + frac * el.offsetHeight;
      window.scrollTo({ top: id === "rodape" ? document.body.scrollHeight : top, behavior: "instant" });
    }, [id, frac]);
    await page.waitForTimeout(2200);
    const f = path.join(out, `${prefix}${name}-${String(i++).padStart(2, "0")}-${id}${frac ? "-" + Math.round(frac * 100) : ""}.png`);
    await page.screenshot({ path: f });
  }
  const probe = await page.evaluate(() => ({ ...window.__storyProbe, overflowX: document.documentElement.scrollWidth - window.innerWidth }));
  report[name] = { errors, probe };
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(report, null, 1));
