const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new globalThis.URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");

const PORT = "3152";
const APP = RAIZ + "/premium-react-engine";
const OUT = RAIZ + "/docs/missao-f3-8-f3-9-finalizacao";
const SHOTS = path.join(OUT, "validacao");
const VIDEOS = path.join(OUT, "videos");
const URL = `http://127.0.0.1:${PORT}/vitaminas`;
const GPU = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VPs = [
  { name: "1920x1080", w: 1920, h: 1080, mob: false },
  { name: "1440x900", w: 1440, h: 900, mob: false },
  { name: "1366x768", w: 1366, h: 768, mob: false },
  { name: "768x1024", w: 768, h: 1024, mob: true },
  { name: "390x844", w: 390, h: 844, mob: true },
  { name: "360x800", w: 360, h: 800, mob: true },
];

async function waitServer(url, ms = 45000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try { const r = await fetch(url); if (r.status < 500) return; } catch {}
    await sleep(300);
  }
  throw new Error("Server timeout");
}

async function smoothScroll(page, a, b, dur) {
  return page.evaluate(({ a, b, dur }) => new Promise((resolve) => {
    const maxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const y0 = maxY * a, y1 = maxY * b, ft = [];
    let prev = performance.now();
    const t0 = prev;
    function step(now) {
      ft.push(now - prev); prev = now;
      const p = Math.min(1, (now - t0) / dur);
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      window.scrollTo({ top: Math.round(y0 + (y1 - y0) * ease), behavior: "instant" });
      if (p < 1) requestAnimationFrame(step);
      else {
        const s = ft.slice(1).sort((x, y) => x - y);
        const q = (k) => s[Math.min(s.length - 1, Math.floor(k * s.length))] || 16.7;
        resolve({ frames: s.length, medianMs: +q(0.5).toFixed(2), p99Ms: +q(0.99).toFixed(2), fpsMedian: +(1000 / q(0.5)).toFixed(1), over33: s.filter((x) => x > 33.4).length, over50: s.filter((x) => x > 50).length });
      }
    }
    requestAnimationFrame(step);
  }), { a, b, dur });
}

async function discreteSweep(page) {
  await page.evaluate(() => {
    window.__ft = []; let prev = performance.now();
    const tick = (now) => { window.__ft.push(now - prev); prev = now; if (window.__ftRun) requestAnimationFrame(tick); };
    window.__ftRun = true; requestAnimationFrame(tick);
  });
  for (let i = 0; i <= 20; i++) {
    await page.evaluate((f) => window.scrollTo({ top: Math.round((document.documentElement.scrollHeight - window.innerHeight) * f), behavior: "instant" }), i / 20);
    await sleep(130);
  }
  for (let i = 19; i >= 0; i--) {
    await page.evaluate((f) => window.scrollTo({ top: Math.round((document.documentElement.scrollHeight - window.innerHeight) * f), behavior: "instant" }), i / 20);
    await sleep(130);
  }
  return page.evaluate(() => {
    window.__ftRun = false;
    const s = (window.__ft || []).slice(1).sort((a, b) => a - b);
    const q = (k) => s[Math.min(s.length - 1, Math.floor(k * s.length))] || 16.7;
    return { frames: s.length, medianMs: +q(0.5).toFixed(2), p99Ms: +q(0.99).toFixed(2), fpsMedian: +(1000 / q(0.5)).toFixed(1), over33: s.filter((x) => x > 33.4).length, over50: s.filter((x) => x > 50).length };
  });
}

async function recordVideo(browser, name, vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.mob, hasTouch: vp.mob, recordVideo: { dir: VIDEOS, size: { width: vp.w, height: vp.h } } });
  const page = await ctx.newPage(); const vid = page.video();
  await page.goto(URL, { waitUntil: "domcontentloaded" });
  await page.waitForSelector('[data-testid="site-loader"]', { state: "detached", timeout: 45000 });
  await sleep(1200);
  await smoothScroll(page, 0, 0.52, 6000);
  await sleep(650);
  await smoothScroll(page, 0.52, 1.0, 5000);
  await sleep(900);
  await smoothScroll(page, 1.0, 0, 3200);
  await sleep(600);
  await ctx.close();
  const dst = path.join(VIDEOS, name);
  if (fs.existsSync(dst)) fs.unlinkSync(dst);
  fs.renameSync(await vid.path(), dst);
  return { file: dst, sizeKB: +(fs.statSync(dst).size / 1024).toFixed(1) };
}

async function main() {
  fs.mkdirSync(SHOTS, { recursive: true }); fs.mkdirSync(VIDEOS, { recursive: true });
  const srv = spawn("node", ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", PORT], { cwd: APP, stdio: "ignore" });
  const out = { url: URL, loadBreakdown: {}, viewports: [], perf: {}, videos: {}, labRegression: null, reqExec: "" };
  try {
    await waitServer(URL);
    out.reqExec = execFileSync("node", [RAIZ + "/ferramentas/verificar-requisitos-site/verificar_execucao.mjs", URL, "--saida", path.join(OUT, "requisitos-execucao")], { encoding: "utf8" }).trim();
    const browser = await chromium.launch({ headless: true, args: GPU });
    try {
      for (const vp of VPs) {
        const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.mob, hasTouch: vp.mob });
        const page = await ctx.newPage(); const errs = [];
        page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
        page.on("pageerror", (e) => errs.push(String(e)));
        const t0 = Date.now();
        await page.goto(URL, { waitUntil: "domcontentloaded" });
        const dclMs = Date.now() - t0;
        await page.waitForFunction(() => (window.__storyProbe?.frames ?? 0) >= 2, { timeout: 60000 });
        const firstFramesMs = Date.now() - t0;
        await page.waitForSelector('[data-testid="site-loader"]', { state: "detached", timeout: 45000 });
        const loaderGoneMs = Date.now() - t0;
        await sleep(1200);
        await page.screenshot({ path: path.join(SHOTS, `${vp.name}-hero.png`) });
        if (vp.name === "1440x900") {
          out.loadBreakdown = await page.evaluate(({ dclMs, firstFramesMs, loaderGoneMs }) => {
            const res = performance.getEntriesByType("resource").map((r) => ({ name: r.name.split("/").slice(-2).join("/"), sizeKB: +((r.transferSize || r.encodedBodySize || 0) / 1024).toFixed(1), durMs: +r.duration.toFixed(1) }));
            return { dclMs, firstFramesMs, loaderGoneMs, curtainMs: loaderGoneMs - firstFramesMs, glb: res.filter((r) => r.name.endsWith(".glb")), hdr: res.filter((r) => r.name.endsWith(".hdr")) };
          }, { dclMs, firstFramesMs, loaderGoneMs });
          out.perf.desktopDiscrete = await discreteSweep(page);
          out.perf.desktopSmooth = await smoothScroll(page, 0, 1, 6500);
        }
        if (vp.name === "390x844") {
          out.perf.mobileLoaderMs = loaderGoneMs;
          out.perf.mobileDiscrete = await discreteSweep(page);
          out.perf.mobileSmooth = await smoothScroll(page, 0, 1, 6500);
        }
        const dom = await page.evaluate(() => ({ lang: document.documentElement.lang, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth, sig: document.querySelector('[data-testid="assinatura"]')?.textContent?.trim() }));
        out.viewports.push({ name: vp.name, errors: errs.length, ...dom });
        await ctx.close();
      }
      const lp = await browser.newPage({ viewport: { width: 1440, height: 900 } }); const lerr = [];
      lp.on("console", (m) => { if (m.type() === "error") lerr.push(m.text()); });
      await lp.goto(`http://127.0.0.1:${PORT}/lab/vitaminas`, { waitUntil: "domcontentloaded" });
      await lp.waitForSelector("canvas", { timeout: 30000 }); await sleep(1500);
      out.labRegression = { hasCanvas: true, errors: lerr.length };
      await lp.close();
      out.videos.desktop = await recordVideo(browser, "navegacao-desktop-f3-9.webm", { w: 1440, h: 900, mob: false });
      out.videos.mobile = await recordVideo(browser, "navegacao-mobile-f3-9.webm", { w: 390, h: 844, mob: true });
    } finally { await browser.close(); }
  } finally { try { srv.kill(); } catch {} }
  fs.writeFileSync(path.join(OUT, "perf-f3-9.json"), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error(e); process.exit(1); });
