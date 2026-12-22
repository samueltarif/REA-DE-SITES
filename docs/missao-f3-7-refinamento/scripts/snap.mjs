// Capturas rápidas: node snap.mjs <url> <saida> <LxA> <movel|-> id:frac[,id:frac...]
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");
const [url, out, size, movel, lista] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
const m = movel === "movel";
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: m, hasTouch: m });
const page = await ctx.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(String(e)));
page.on("console", (x) => x.type() === "error" && errs.push(x.text()));
await page.goto(url, { waitUntil: "domcontentloaded" });
await page.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 90000 });
await page.waitForTimeout(3500);
for (const item of lista.split(",")) {
  const [id, f] = item.split(":");
  await page.evaluate(([id, f]) => { const el = document.getElementById(id); window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + Number(f) * el.offsetHeight, behavior: "instant" }); }, [id, f]);
  await page.waitForTimeout(1800);
  await page.screenshot({ path: path.join(out, `${W}-${id}-${f}.png`) });
}
console.log("erros:", errs.length, errs.slice(0, 3).join(" | "));
await b.close();
