const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new globalThis.URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");

const APP_DIR = RAIZ + "/premium-react-engine";
const OUT_CAP = RAIZ + "/docs/missao-f3-4-organicos/capturas";
const OUT_COMP = RAIZ + "/docs/missao-f3-4-organicos/comparativos";
const OUT_JSON = RAIZ + "/docs/missao-f3-4-organicos/desempenho_f3_4.json";
const URL = "http://127.0.0.1:3135/lab/vitaminas";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitServer(url, timeoutMs = 45000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try { const r = await fetch(url); if (r.status < 500) return; } catch {}
    await sleep(300);
  }
  throw new Error("Server timeout");
}

async function readTelemetry(page) {
  return page.evaluate(() => {
    const t = (s) => document.querySelector(s)?.textContent?.trim() ?? "";
    const aside = document.querySelector("aside")?.innerText ?? "";
    const renderer = aside.split("\n").find((l) => l.includes("WebGL:") || l.includes("GPU:")) ?? "";
    return { fps: t('[data-testid="telemetry-fps"]'), draws: t('[data-testid="telemetry-draws"]'), tris: t('[data-testid="telemetry-tris"]'), renderer };
  });
}

async function setPanel(page, open) {
  const vis = await page.locator("aside").isVisible().catch(() => false);
  if (open && !vis) await page.getByRole("button", { name: "Abrir Controles 3D" }).click();
  else if (!open && vis) await page.getByRole("button", { name: "Ocultar" }).click();
  await sleep(250);
}

async function main() {
  fs.mkdirSync(OUT_CAP, { recursive: true });
  fs.mkdirSync(OUT_COMP, { recursive: true });
  const srv = spawn("node", ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3135"], { cwd: APP_DIR, stdio: ["ignore", "pipe", "pipe"] });
  let srvErr = "";
  srv.stderr.on("data", (d) => { srvErr += String(d); });
  srv.on("exit", (code) => { if (code) console.error("SRV_EXIT:", code, srvErr); });
  const report = { url: URL, consoleErrors: [], pageErrors: [], viewports: {}, demoStages: [], loadMs: 0, adr0025: "" };

  try {
    await waitServer(URL);
    try {
      report.adr0025 = execFileSync("node", [RAIZ + "/ferramentas/verificar-requisitos-site/verificar_execucao.mjs", URL, "--json"], { encoding: "utf8" });
    } catch (e) { report.adr0025 = String(e.stdout || e.message); }

    const browser = await chromium.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"] });
    try {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: OUT_CAP, size: { width: 1280, height: 800 } } });
      const page = await ctx.newPage();
      page.on("console", (m) => { if (m.type() === "error") report.consoleErrors.push(m.text()); });
      page.on("pageerror", (e) => report.pageErrors.push(String(e)));

      const t0 = Date.now();
      await page.goto(URL, { waitUntil: "load", timeout: 45000 });
      await page.waitForSelector('[data-testid="telemetry-fps"]', { timeout: 25000 });
      await sleep(1800);
      report.loadMs = Date.now() - t0;
      const sample1 = await readTelemetry(page);
      await sleep(1100);
      const sample2 = await readTelemetry(page);
      report.viewports["1440x900"] = { sample1, sample2 };
      await page.screenshot({ path: path.join(OUT_CAP, "vp-1440x900.png") });

      // DEPOIS 01: Violeta (tampa metálica + contraste painel)
      await page.getByRole("button", { name: "Violeta" }).click();
      await sleep(1800);
      await page.screenshot({ path: path.join(OUT_COMP, "depois-01-violeta-tampa-painel.png") });

      // DEPOIS Porcelana
      await page.getByRole("button", { name: "Porcelana" }).click();
      await sleep(1600);
      await page.screenshot({ path: path.join(OUT_COMP, "depois-porcelana.png") });

      // DEPOIS 02: Água isolada sem mancha
      await page.getByRole("button", { name: "Lavanda" }).click();
      await sleep(900);
      await page.selectOption("#comp-filter", "agua");
      await sleep(1100);
      await page.screenshot({ path: path.join(OUT_COMP, "depois-02-agua-mancha-piso.png") });

      // DEPOIS 03: Frutas e gomas (Frontal + Macro Gomas)
      await page.selectOption("#comp-filter", "todos");
      await page.getByRole("button", { name: "Frontal" }).click();
      await sleep(1100);
      await page.screenshot({ path: path.join(OUT_COMP, "depois-03-frutas-e-gomas.png") });
      await page.getByRole("button", { name: "Gomas Internas" }).click();
      await sleep(950);
      await page.screenshot({ path: path.join(OUT_CAP, "depois-macro-gomas.png") });

      // Demonstração cinematográfica em 8 etapas (Reproduzir / Pausar / Inverter / Reiniciar)
      await page.getByRole("button", { name: "Completa" }).click();
      await sleep(700);
      await page.getByRole("button", { name: "Reproduzir demonstração" }).click();
      for (let i = 0; i < 4; i++) {
        await sleep(1700);
        const lbl = await page.getByTestId("demo-stage-label").textContent();
        report.demoStages.push(lbl);
        if (i === 1 || i === 2) await page.screenshot({ path: path.join(OUT_CAP, `demo-etapa-${i + 1}.png`) });
      }
      await page.getByRole("button", { name: "Pausar" }).click();
      await sleep(400);
      await page.getByRole("button", { name: "Inverter movimento" }).click();
      await sleep(1800);
      await page.getByRole("button", { name: "Reiniciar" }).click();
      await sleep(900);
      await page.getByRole("button", { name: "Resetar" }).click();
      await sleep(700);

      // Demais resoluções desktop/tablet
      for (const vp of [[1920, 1080], [1366, 768], [768, 1024]]) {
        await page.setViewportSize({ width: vp[0], height: vp[1] });
        await setPanel(page, true);
        await page.getByRole("button", { name: "Completa" }).click();
        await sleep(1200);
        report.viewports[`${vp[0]}x${vp[1]}`] = await readTelemetry(page);
        await setPanel(page, vp[0] >= 1080);
        await sleep(450);
        await page.screenshot({ path: path.join(OUT_CAP, `vp-${vp[0]}x${vp[1]}.png`) });
      }

      const vid = await page.video()?.path();
      await ctx.close();
      if (vid && fs.existsSync(vid)) {
        const dest = path.join(OUT_CAP, "demo-f3-4-animacoes.webm");
        if (fs.existsSync(dest)) fs.unlinkSync(dest);
        fs.renameSync(vid, dest);
      }

      for (const vp of [[390, 844], [360, 800]]) {
        const mc = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, isMobile: true, hasTouch: true });
        const mp = await mc.newPage();
        mp.on("console", (m) => { if (m.type() === "error") report.consoleErrors.push(m.text()); });
        await mp.goto(URL, { waitUntil: "load", timeout: 45000 });
        await mp.waitForSelector("canvas", { timeout: 25000 });
        await sleep(2200);
        await mp.screenshot({ path: path.join(OUT_CAP, `vp-${vp[0]}x${vp[1]}.png`) });
        await setPanel(mp, true);
        await sleep(1100);
        report.viewports[`${vp[0]}x${vp[1]}`] = await readTelemetry(mp);
        await mc.close();
      }
    } finally { await browser.close(); }
  } finally { try { srv.kill(); } catch {} }

  fs.writeFileSync(OUT_JSON, JSON.stringify(report, null, 2), "utf-8");
  console.log("F34_CAPTURE_OK:", JSON.stringify({ errors: report.consoleErrors.length + report.pageErrors.length, loadMs: report.loadMs, demoStages: report.demoStages }));
}
main().catch((e) => { console.error(e); process.exit(1); });
