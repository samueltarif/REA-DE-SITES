const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new globalThis.URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");

const APP_DIR = RAIZ + "/premium-react-engine";
const OUT_CAPS = RAIZ + "/docs/missao-f3-3-webgl/capturas";
const OUT_JSON = RAIZ + "/docs/missao-f3-3-webgl/desempenho_browser.json";
const URL = "http://127.0.0.1:3133/lab/vitaminas";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitServer(url, srvLogs, timeoutMs = 60000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return Date.now() - t0;
    } catch {}
    await sleep(500);
  }
  throw new Error("Timeout waiting for Next.js server:\n" + srvLogs.join(""));
}

async function readTelemetry(page) {
  return page.evaluate(() => {
    const text = (sel) => document.querySelector(sel)?.textContent?.trim() ?? "";
    const aside = document.querySelector("aside")?.innerText ?? "";
    const rendererLine = aside.split("\n").find((l) => l.includes("WebGL:") || l.includes("GPU:")) ?? "";
    return {
      fps: text('[data-testid="telemetry-fps"]'),
      draws: text('[data-testid="telemetry-draws"]'),
      tris: text('[data-testid="telemetry-tris"]'),
      rendererLine,
    };
  });
}

async function setPanel(page, shouldOpen) {
  const hasAside = await page.locator("aside").isVisible().catch(() => false);
  if (shouldOpen && !hasAside) {
    await page.getByRole("button", { name: "Abrir Controles 3D" }).click();
    await sleep(250);
  } else if (!shouldOpen && hasAside) {
    await page.getByRole("button", { name: "Ocultar" }).click();
    await sleep(250);
  }
}

async function main() {
  fs.mkdirSync(OUT_CAPS, { recursive: true });
  const srvLogs = [];
  const srv = spawn("node", ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3133"], {
    cwd: APP_DIR,
    stdio: ["ignore", "pipe", "pipe"],
  });
  srv.stdout.on("data", (d) => srvLogs.push(String(d)));
  srv.stderr.on("data", (d) => srvLogs.push(String(d)));

  const report = { url: URL, consoleErrors: [], pageErrors: [], viewports: {}, webglViews: {}, loadMs: 0, adp0025: "" };
  try {
    await waitServer(URL, srvLogs, 65000);
    try {
      report.adp0025 = execFileSync("node", [RAIZ + "/ferramentas/verificar-requisitos-site/verificar_execucao.mjs", URL, "--json"], { encoding: "utf8" });
    } catch (e) {
      report.adp0025 = String(e.stdout || e.message);
    }
    const browser = await chromium.launch({
      headless: true,
      args: ["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"],
    });
    try {
      const ctx = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        recordVideo: { dir: OUT_CAPS, size: { width: 1280, height: 800 } },
      });
      const page = await ctx.newPage();
      page.on("console", (m) => { if (m.type() === "error") report.consoleErrors.push(m.text()); });
      page.on("pageerror", (e) => report.pageErrors.push(String(e)));

      const tStart = Date.now();
      await page.goto(URL, { waitUntil: "load", timeout: 45000 });
      await page.waitForSelector('[data-testid="telemetry-fps"]', { timeout: 35000 });
      await sleep(2200);
      report.loadMs = Date.now() - tStart;
      report.desktopTelemetry = await readTelemetry(page);
      console.log("DESKTOP_READY:", JSON.stringify(report.desktopTelemetry));

      await page.screenshot({ path: path.join(OUT_CAPS, "vp-1440x900.png") });
      report.viewports["1440x900"] = report.desktopTelemetry;

      // Video demo of lighting & pivot interactions
      for (const btn of ["Porcelana", "Violeta", "Lavanda", "Girar Frasco", "Abrir Tampa", "Dispersar Gomas", "Separar Peças"]) {
        await page.getByRole("button", { name: btn }).click();
        await sleep(950);
      }
      await page.getByRole("button", { name: "Resetar" }).click();
      await sleep(900);

      // Capture 8 clean desktop views for Blender x WebGL comparison
      const shots = [
        { key: "01-frontal", btn: "Frontal" },
        { key: "02-perspectiva", btn: "Perspectiva" },
        { key: "03-tampa", btn: "Tampa Cromada" },
        { key: "04-gomas", btn: "Gomas Internas" },
        { key: "05-rotulo", btn: "Rótulo S. Tarif" },
        { key: "06-transparencia", btn: "Frontal", light: "Porcelana" },
        { key: "07-aberto", btn: "Frasco Aberto", openLid: true, light: "Lavanda" },
        { key: "08-completa", btn: "Completa", closeLid: true, light: "Lavanda" },
      ];
      for (const s of shots) {
        await setPanel(page, true);
        if (s.light) await page.getByRole("button", { name: s.light }).click();
        if (s.openLid) await page.getByRole("button", { name: "Abrir Tampa" }).click();
        if (s.closeLid) await page.getByRole("button", { name: "Fechar Tampa" }).click();
        await page.getByRole("button", { name: s.btn }).click();
        await setPanel(page, false);
        await sleep(1100);
        await page.screenshot({ path: path.join(OUT_CAPS, `webgl-${s.key}.png`) });
        report.webglViews[s.key] = "captured";
      }

      // Desktop extra viewports
      for (const vp of [[1920, 1080], [1366, 768], [768, 1024]]) {
        await page.setViewportSize({ width: vp[0], height: vp[1] });
        await setPanel(page, true);
        await page.getByRole("button", { name: "Completa" }).click();
        await sleep(900);
        const tel = await readTelemetry(page);
        await setPanel(page, vp[0] >= 1080);
        await sleep(500);
        await page.screenshot({ path: path.join(OUT_CAPS, `vp-${vp[0]}x${vp[1]}.png`) });
        report.viewports[`${vp[0]}x${vp[1]}`] = tel;
      }

      const vidPath = await page.video()?.path();
      await ctx.close();
      if (vidPath && fs.existsSync(vidPath)) {
        const dest = path.join(OUT_CAPS, "demo-interacao-lab-vitaminas.webm");
        if (fs.existsSync(dest)) fs.unlinkSync(dest);
        fs.renameSync(vidPath, dest);
      }

      // Fresh mobile context (390x844 & 360x800)
      for (const vp of [[390, 844], [360, 800]]) {
        const mCtx = await browser.newContext({
          viewport: { width: vp[0], height: vp[1] },
          isMobile: true,
          hasTouch: true,
        });
        const mPage = await mCtx.newPage();
        mPage.on("console", (m) => { if (m.type() === "error") report.consoleErrors.push(m.text()); });
        await mPage.goto(URL, { waitUntil: "load", timeout: 45000 });
        await mPage.waitForSelector("canvas", { timeout: 25000 });
        await sleep(2400);
        await mPage.screenshot({ path: path.join(OUT_CAPS, `vp-${vp[0]}x${vp[1]}.png`) });
        if (vp[0] === 390) {
          await mPage.screenshot({ path: path.join(OUT_CAPS, "webgl-09-mobile.png") });
          await setPanel(mPage, true);
          await sleep(800);
          report.viewports[`${vp[0]}x${vp[1]}`] = await readTelemetry(mPage);
        }
        await mCtx.close();
      }
    } finally {
      await browser.close();
    }
  } finally {
    try { spawn("taskkill", ["/pid", String(srv.pid), "/t", "/f"], { stdio: "ignore" }); } catch {}
  }

  fs.writeFileSync(OUT_JSON, JSON.stringify(report, null, 2), "utf-8");
  console.log("CAPTURE_DONE:", JSON.stringify({ consoleErrors: report.consoleErrors.length, pageErrors: report.pageErrors.length, loadMs: report.loadMs, desktop: report.desktopTelemetry }));
}

main().catch((e) => { console.error(e); process.exit(1); });
