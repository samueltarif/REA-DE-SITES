const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new globalThis.URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");

const [mode = "antes", port = "3147"] = process.argv.slice(2);
const APP_DIR = RAIZ + "/premium-react-engine";
const OUT_ROOT = RAIZ + "/docs/missao-f3-7a-transicoes-auditoria";
const SHOT_DIR = path.join(OUT_ROOT, mode);
const URL = `http://127.0.0.1:${port}/vitaminas`;
const GPU = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitServer(url, ms = 45000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try { const r = await fetch(url); if (r.status < 500) return; } catch {}
    await sleep(300);
  }
  throw new Error("Server timeout");
}

async function scrollSweep(page, positions) {
  const frames = [];
  await page.evaluate(() => {
    window.__ft = [];
    let prev = performance.now();
    const tick = (now) => {
      window.__ft.push(now - prev);
      prev = now;
      if (window.__ftRun) requestAnimationFrame(tick);
    };
    window.__ftRun = true;
    requestAnimationFrame(tick);
  });
  for (const yFrac of positions) {
    await page.evaluate((f) => {
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: Math.round(maxY * f), behavior: "instant" });
    }, yFrac);
    await sleep(140);
  }
  const res = await page.evaluate(() => {
    window.__ftRun = false;
    const arr = (window.__ft || []).slice(1).sort((a, b) => a - b);
    const q = (p) => arr[Math.min(arr.length - 1, Math.floor(p * arr.length))] || 16.7;
    return {
      frames: arr.length,
      medianMs: +q(0.5).toFixed(2),
      p99Ms: +q(0.99).toFixed(2),
      fpsMedian: +(1000 / q(0.5)).toFixed(1),
      over33: arr.filter((x) => x > 33.4).length,
      over50: arr.filter((x) => x > 50).length,
    };
  });
  void frames;
  return res;
}

async function captureSet(page, prefix) {
  const spots = [
    { name: "sabor-mid", sel: "#sabor", offset: -190 },
    { name: "ingredientes-bottom", sel: "#ingredientes", offset: 180 },
    { name: "gomas-top-bottom", sel: "#gomas", offset: -150 },
    { name: "final-rodape", sel: "footer", offset: -520 },
  ];
  for (const sp of spots) {
    await page.evaluate(({ sel, offset }) => {
      const el = document.querySelector(sel);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
    }, sp);
    await sleep(900);
    await page.screenshot({ path: path.join(SHOT_DIR, `${prefix}-${sp.name}.png`) });
  }
}

async function main() {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const srv = spawn("node", ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port], { cwd: APP_DIR, stdio: "ignore" });
  const report = { mode, url: URL, loadBreakdown: {}, desktop: {}, mobile: {}, errors: [] };

  try {
    await waitServer(URL);
    const browser = await chromium.launch({ headless: true, args: GPU });
    try {
      // 1. Desktop (1440x900) + precise resource & loader timing
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.addInitScript(() => {
        window.__t0 = performance.now();
        window.__marks = {};
        const attach = () => {
          if (!document.documentElement) return;
          const obs = new MutationObserver(() => {
            if (!window.__marks.canvas && document.querySelector("canvas")) window.__marks.canvas = +(performance.now() - window.__t0).toFixed(1);
            if (!window.__marks.loaderDetached && !document.querySelector('[data-testid="site-loader"]')) window.__marks.loaderDetached = +(performance.now() - window.__t0).toFixed(1);
          });
          obs.observe(document.documentElement, { childList: true, subtree: true });
        };
        if (document.documentElement) attach();
        else window.addEventListener("DOMContentLoaded", attach, { once: true });
      });
      const page = await ctx.newPage();
      page.on("console", (m) => { if (m.type() === "error") report.errors.push(m.text()); });
      page.on("pageerror", (e) => report.errors.push(String(e)));

      const tNav = Date.now();
      await page.goto(URL, { waitUntil: "domcontentloaded" });
      const dclMs = Date.now() - tNav;
      await page.waitForFunction(() => (window.__storyProbe?.frames ?? 0) >= 4, { timeout: 60000 });
      const first4FramesMs = Date.now() - tNav;
      await page.waitForSelector('[data-testid="site-loader"]', { state: "detached", timeout: 45000 });
      const loaderGoneMs = Date.now() - tNav;

      report.loadBreakdown = await page.evaluate(({ dclMs, first4FramesMs, loaderGoneMs }) => {
        const res = performance.getEntriesByType("resource").map((r) => ({
          name: r.name.split("/").slice(-2).join("/"),
          type: r.initiatorType,
          sizeKB: +((r.transferSize || r.encodedBodySize || 0) / 1024).toFixed(1),
          startMs: +r.startTime.toFixed(1),
          durMs: +r.duration.toFixed(1),
        }));
        const glb = res.filter((r) => r.name.endsWith(".glb"));
        const hdr = res.filter((r) => r.name.endsWith(".hdr"));
        const jsTotalKB = +res.filter((r) => r.name.includes(".js")).reduce((a, b) => a + b.sizeKB, 0).toFixed(1);
        return {
          dclMs,
          first4FramesMs,
          loaderGoneMs,
          curtainAnimMs: +(loaderGoneMs - first4FramesMs).toFixed(1),
          marks: window.__marks,
          glb,
          hdr,
          jsTotalKB,
          longestResources: [...res].sort((a, b) => b.durMs - a.durMs).slice(0, 6),
        };
      }, { dclMs, first4FramesMs, loaderGoneMs });

      await sleep(800);
      await captureSet(page, "desktop-1440");
      const seq = [];
      for (let i = 0; i <= 20; i++) seq.push(i / 20);
      for (let i = 19; i >= 0; i--) seq.push(i / 20);
      report.desktop.scrollPerf = await scrollSweep(page, seq);
      await ctx.close();

      // 2. Mobile (390x844 emulated on D3D11)
      const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const mp = await mCtx.newPage();
      mp.on("console", (m) => { if (m.type() === "error") report.errors.push(m.text()); });
      const tm0 = Date.now();
      await mp.goto(URL, { waitUntil: "domcontentloaded" });
      await mp.waitForSelector('[data-testid="site-loader"]', { state: "detached", timeout: 45000 });
      report.mobile.loaderGoneMs = Date.now() - tm0;
      await sleep(800);
      await captureSet(mp, "mobile-390");
      report.mobile.scrollPerf = await scrollSweep(mp, seq);
      await mCtx.close();
    } finally { await browser.close(); }
  } finally { try { srv.kill(); } catch {} }

  fs.writeFileSync(path.join(OUT_ROOT, `audit-${mode}.json`), JSON.stringify(report, null, 2));
  console.log("AUDIT_DONE:", mode, JSON.stringify({ errors: report.errors.length, load: report.loadBreakdown, deskPerf: report.desktop.scrollPerf, mobPerf: report.mobile.scrollPerf }));
}
main().catch((e) => { console.error(e); process.exit(1); });
