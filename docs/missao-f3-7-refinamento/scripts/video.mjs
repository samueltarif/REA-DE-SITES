// Vídeo da navegação completa do /vitaminas (M-F3.7): desce seção por seção com pausa de leitura,
// escolhe um kit (microinteração), volta subindo até o topo (reversibilidade).
// Uso: node video.mjs <url> <pasta-saida> [desktop|mobile]
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");
const [url = "http://127.0.0.1:3143/vitaminas", out = "video", which = "desktop"] = process.argv.slice(2);
const mobile = which === "mobile";
const vp = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 };
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, recordVideo: { dir: out, size: vp } });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: "domcontentloaded" });
await page.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 90000 });
await page.waitForTimeout(4000);
const glide = (to, ms) => page.evaluate(([to, ms]) => new Promise((r) => {
  const from = scrollY, t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / ms);
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    window.scrollTo(0, from + (to - from) * e);
    k < 1 ? requestAnimationFrame(step) : r();
  };
  requestAnimationFrame(step);
}), [to, ms]);
const topOf = (id, frac = 0) => page.evaluate(([id, frac]) => { const el = document.getElementById(id); return el.offsetTop + frac * el.offsetHeight; }, [id, frac]);
const ids = ["sabor", "ritual", "ingredientes", "experiencia", "gomas", "kits", "duvidas", "final"];
for (const id of ids) {
  if (id === "ritual") { // o ritual é longo: atravessa devagar para mostrar a abertura completa
    await glide(await topOf(id), 3200);
    await glide(await topOf(id, 0.62), 6500);
  } else await glide(await topOf(id), 3200);
  await page.waitForTimeout(1600);
  if (id === "kits") {
    await page.click("text=Frasco individual");
    await page.waitForTimeout(1400);
    await page.click("text=Clube S. Tarif");
    await page.waitForTimeout(1400);
    await page.click("[aria-label='Aumentar quantidade']");
    await page.waitForTimeout(1600);
  }
}
await glide(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), 2500);
await page.waitForTimeout(2500);
await glide(await topOf("gomas"), 7000); // subida: tudo se desfaz na ordem inversa
await page.waitForTimeout(1200);
await glide(await topOf("ritual", 0.4), 7000);
await page.waitForTimeout(1200);
await glide(0, 5000);
await page.waitForTimeout(2500);
const v = page.video();
await ctx.close();
const dest = path.join(out, `navegacao-${which}.webm`);
await v.saveAs(dest);
await v.delete();
await browser.close();
console.log(dest);
