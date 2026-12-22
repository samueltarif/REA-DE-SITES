const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new globalThis.URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");

const PORT = "3148";
const APP_DIR = RAIZ + "/premium-react-engine";
const OUT = RAIZ + "/docs/missao-f3-7a-transicoes-auditoria";
const SHOTS = path.join(OUT, "validacao");
const VIDEOS = path.join(OUT, "videos");
const URL = `http://127.0.0.1:${PORT}/vitaminas`;
const GPU = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const VIEWPORTS = [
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

async function smoothScroll(page, fromFrac, toFrac, durationMs) {
  return page.evaluate(({ a, b, dur }) => new Promise((resolve) => {
    const maxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const y0 = maxY * a;
    const y1 = maxY * b;
    const ft = [];
    let prev = performance.now();
    const t0 = prev;
    function step(now) {
      ft.push(now - prev);
      prev = now;
      const p = Math.min(1, (now - t0) / dur);
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      window.scrollTo({ top: Math.round(y0 + (y1 - y0) * ease), behavior: "instant" });
      if (p < 1) requestAnimationFrame(step);
      else {
        const sorted = ft.slice(1).sort((x, y) => x - y);
        const q = (pct) => sorted[Math.min(sorted.length - 1, Math.floor(pct * sorted.length))] || 16.7;
        resolve({
          frames: sorted.length,
          medianMs: +q(0.5).toFixed(2),
          p99Ms: +q(0.99).toFixed(2),
          fpsMedian: +(1000 / q(0.5)).toFixed(1),
          over33: sorted.filter((x) => x > 33.4).length,
          over50: sorted.filter((x) => x > 50).length,
        });
      }
    }
    requestAnimationFrame(step);
  }), { a: fromFrac, b: toFrac, dur: durationMs });
}

async function waitReady(page) {
  await page.goto(URL, { waitUntil: "domcontentloaded" });
  await page.waitForSelector('[data-testid="site-loader"]', { state: "detached", timeout: 45000 });
  await page.waitForFunction(() => (window.__storyProbe?.frames ?? 0) >= 6, { timeout: 45000 });
  await sleep(1600);
}

async function inspectViewport(browser, vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.mob, hasTouch: vp.mob });
  const page = await ctx.newPage();
  const errs = [];
  page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  page.on("pageerror", (e) => errs.push(String(e)));

  await waitReady(page);
  await page.screenshot({ path: path.join(SHOTS, `${vp.name}-01-hero.png`) });

  const stats = {};
  if (vp.name === "1440x900" || vp.name === "390x844") {
    stats.slowDown = await smoothScroll(page, 0, 1, 7000);
    await sleep(500);
    await page.screenshot({ path: path.join(SHOTS, `${vp.name}-02-rodape.png`) });
    stats.fastUp = await smoothScroll(page, 1, 0, 1800);
    await sleep(500);
    await page.screenshot({ path: path.join(SHOTS, `${vp.name}-03-retorno-topo.png`) });
    stats.scrollYAtTop = await page.evaluate(() => window.scrollY);
  }

  for (const [tag, sel, off] of [["sabor", "#sabor", -140], ["ritual", "#ritual", 260], ["final", "#final", 0], ["rodape", "footer", -460]]) {
    await page.evaluate(({ s, o }) => {
      const el = document.querySelector(s);
      if (el) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY + o), behavior: "instant" });
    }, { s: sel, o: off });
    await sleep(650);
    await page.screenshot({ path: path.join(SHOTS, `${vp.name}-${tag}.png`) });
  }

  const domAudit = await page.evaluate(() => {
    const sig = document.querySelector('[data-testid="assinatura"]');
    const sigRect = sig?.getBoundingClientRect();
    const bgHex = getComputedStyle(document.querySelector(".site-vitaminas") || document.body).getPropertyValue("--bg").trim();
    const probe = window.__storyProbe || null;
    return {
      lang: document.documentElement.lang,
      horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      signatureText: sig?.textContent?.trim() || "",
      signatureHeight: sigRect ? Math.round(sigRect.height) : 0,
      footerBgCssVar: bgHex,
      probe,
    };
  });

  if (vp.name === "1440x900") {
    await page.locator('footer a[href="#sabor"]').click();
    await sleep(900);
    stats.navSaborS = await page.evaluate(() => +(window.__storyProbe?.s ?? -1).toFixed(2));
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await sleep(500);
    await page.locator('header a[href="#kits"]').first().click();
    await sleep(900);
    stats.navKitsS = await page.evaluate(() => +(window.__storyProbe?.s ?? -1).toFixed(2));
  }

  await ctx.close();
  return { ...vp, errors: errs, domAudit, stats };
}

async function recordWalkthrough(browser, name, vp, durationDown, durationUp) {
  const ctx = await browser.newContext({
    viewport: { width: vp.w, height: vp.h },
    isMobile: vp.mob,
    hasTouch: vp.mob,
    recordVideo: { dir: VIDEOS, size: { width: vp.w, height: vp.h } },
  });
  const page = await ctx.newPage();
  const vid = page.video();
  await waitReady(page);
  await sleep(700);
  await smoothScroll(page, 0, 0.34, Math.round(durationDown * 0.36));
  await sleep(600);
  await smoothScroll(page, 0.34, 0.72, Math.round(durationDown * 0.36));
  await sleep(600);
  await smoothScroll(page, 0.72, 1.0, Math.round(durationDown * 0.28));
  await sleep(1100);
  await smoothScroll(page, 1.0, 0, durationUp);
  await sleep(700);
  await ctx.close();
  const src = await vid.path();
  const dst = path.join(VIDEOS, name);
  if (fs.existsSync(dst)) fs.unlinkSync(dst);
  fs.renameSync(src, dst);
  return { file: dst, sizeKB: +(fs.statSync(dst).size / 1024).toFixed(1) };
}

async function checkReducedMotion(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await waitReady(page);
  const rmCheck = await page.evaluate(() => ({
    prefersReduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    probe: window.__storyProbe || null,
  }));
  await page.screenshot({ path: path.join(SHOTS, "reduced-motion-1440-hero.png") });
  await ctx.close();
  return rmCheck;
}

async function main() {
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.mkdirSync(VIDEOS, { recursive: true });
  const srv = spawn("node", ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", PORT], { cwd: APP_DIR, stdio: "ignore" });
  const out = { url: URL, viewports: [], videos: {}, reducedMotion: null };
  try {
    await waitServer(URL);
    const browser = await chromium.launch({ headless: true, args: GPU });
    try {
      for (const vp of VIEWPORTS) out.viewports.push(await inspectViewport(browser, vp));
      out.reducedMotion = await checkReducedMotion(browser);
      out.videos.desktop = await recordWalkthrough(browser, "navegacao-desktop-f3-7a.webm", { w: 1440, h: 900, mob: false }, 12000, 3500);
      out.videos.mobile = await recordWalkthrough(browser, "navegacao-mobile-f3-7a.webm", { w: 390, h: 844, mob: true }, 12000, 3500);
    } finally { await browser.close(); }
  } finally { try { srv.kill(); } catch {} }
  fs.writeFileSync(path.join(OUT, "capture-report.json"), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
