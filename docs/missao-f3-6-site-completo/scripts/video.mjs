// Vídeo da navegação completa do site /vitaminas com rolagem contínua (ida) e retorno parcial (reversibilidade).
// Uso: node video.mjs <url> <pasta-saida> [desktop|mobile]
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");
const [url = "http://127.0.0.1:3143/vitaminas", out = "video", which = "desktop"] = process.argv.slice(2);
const vp = which === "mobile" ? { width: 390, height: 844 } : { width: 1440, height: 900 };
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const ctx = await browser.newContext({ viewport: vp, isMobile: which === "mobile", hasTouch: which === "mobile", recordVideo: { dir: out, size: vp } });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: "domcontentloaded" });
await page.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 60000 });
await page.waitForTimeout(3500);
// Rolagem contínua de velocidade constante (ida), pausa no fim e retorno até o ritual (volta).
await page.evaluate(async (sec) => {
  const glide = (from, to, ms) => new Promise((r) => {
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      window.scrollTo(0, from + (to - from) * e);
      k < 1 ? requestAnimationFrame(step) : r();
    };
    requestAnimationFrame(step);
  });
  const max = document.documentElement.scrollHeight - innerHeight;
  await glide(0, max, sec * 1000);
  await new Promise((r) => setTimeout(r, 2500));
  const ritual = document.getElementById("ritual");
  await glide(max, ritual.offsetTop + ritual.offsetHeight * 0.4, 9000);
  await new Promise((r) => setTimeout(r, 1500));
  await glide(scrollY, 0, 6000);
  await new Promise((r) => setTimeout(r, 2500));
}, which === "mobile" ? 50 : 62);
const v = page.video();
await ctx.close();
const dest = path.join(out, `navegacao-${which}.webm`);
await v.saveAs(dest);
await v.delete();
await browser.close();
console.log(dest);
