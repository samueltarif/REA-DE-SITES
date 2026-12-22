const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");

const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:3147";
const OUT_DIR = RAIZ + "/docs/missao-f4-site-02-criogenico";
const SHOTS = path.join(OUT_DIR, "capturas");
const VIDEOS = path.join(OUT_DIR, "videos");
const FIGMA_DIR = path.join(OUT_DIR, "figma");
for (const d of [SHOTS, VIDEOS, FIGMA_DIR]) fs.mkdirSync(d, { recursive: true });

async function measureFps(page, ms = 1800) {
  return page.evaluate((dur) => new Promise((resolve) => {
    const times = [];
    let last = performance.now();
    const endAt = last + dur;
    function step(now) {
      times.push(now - last);
      last = now;
      if (now < endAt) requestAnimationFrame(step);
      else {
        const sorted = [...times].sort((a, b) => a - b);
        const medianMs = sorted[Math.floor(sorted.length / 2)] || 16.6;
        resolve({
          frames: times.length,
          fpsMedian: Math.round(1000 / medianMs),
          medianMs: +medianMs.toFixed(2),
          gt33ms: times.filter((x) => x > 33.3).length,
          gt50ms: times.filter((x) => x > 50).length,
        });
      }
    }
    requestAnimationFrame(step);
  }), ms);
}

async function waitStableCanvas(page) {
  await page.waitForSelector('[data-testid="cryo-fps"]', { state: "attached", timeout: 25000 });
  await page.waitForFunction(() => {
    const ready = document.body.dataset.cryoReady === "1";
    const t = document.querySelector('[data-testid="cryo-fps"]')?.textContent || "";
    return ready && t.includes("FPS") && !t.includes("—");
  }, null, { timeout: 35000 });
  await page.waitForTimeout(1000);
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: ["--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"],
  });
  const report = { gpu: {}, desktop: {}, mobile: {}, assets: {}, figmaLocal: {}, site01: {}, errors: [] };

  // 1. Capture local editable Figma ADR-0037 HTML board PNG
  {
    const ctx = await browser.newContext({ viewport: { width: 1540, height: 1200 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    await p.goto(`file:///${FIGMA_DIR.replace(/\\/g, "/")}/direcao-artistica-site02.html`, { waitUntil: "load" });
    await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(FIGMA_DIR, "direcao-artistica-site02.png"), fullPage: true });
    report.figmaLocal.captured = true;
    await ctx.close();
  }

  // 2. Desktop full validation + video (1440x900)
  {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      recordVideo: { dir: VIDEOS, size: { width: 1440, height: 900 } },
    });
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(`pageerror: ${e.message}`));
    page.on("console", (m) => { if (m.type() === "error") errs.push(`console.error: ${m.text()}`); });

    const t0 = Date.now();
    await page.goto(`${BASE_URL}/lab/criogenico`, { waitUntil: "load" });
    await waitStableCanvas(page);
    report.desktop.timeToFirstFpsMs = Date.now() - t0;
    report.gpu = await page.evaluate(() => {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      const ext = gl && gl.getExtension("WEBGL_debug_renderer_info");
      return {
        vendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : "unknown",
        renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown",
      };
    });

    // Resource breakdown
    report.assets.desktopResources = await page.evaluate(() =>
      performance.getEntriesByType("resource")
        .filter((r) => r.name.includes("criogenico") || r.name.includes(".hdr") || r.name.includes("cryo"))
        .map((r) => ({ name: r.name.split("/").slice(-2).join("/"), transferSize: r.transferSize, durationMs: Math.round(r.duration) })),
    );

    await page.screenshot({ path: path.join(SHOTS, "hero-desktop-1440x900.png") });
    report.desktop.fpsIdle = await measureFps(page, 1800);

    // Camera macro CF8 + S. Tarif nameplate
    await page.getByRole("button", { name: "Corpo CF8 e placa" }).click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(SHOTS, "macro-cf8-placa.png") });

    // Camera macro bronze bonnet
    await page.getByRole("button", { name: "Castelo bronze" }).click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(SHOTS, "macro-castelo-bronze.png") });

    // Longitudinal Cutaway + 100% open valve (Cryo internal S-flow active)
    await page.getByRole("button", { name: "Corte interno" }).click();
    await page.getByRole("button", { name: "Corte longitudinal" }).click();
    const openSlider = page.locator('input[type="range"]').first();
    await openSlider.fill("1");
    await openSlider.dispatchEvent("change");
    await page.waitForTimeout(1100);
    await page.screenshot({ path: path.join(SHOTS, "corte-longitudinal-fluxo-aberto.png") });

    // Thermal Stages: Condensation -> Crystals -> Deep Freeze -196 C
    await page.getByRole("button", { name: "Vista geral" }).click();
    await page.getByRole("button", { name: "Corte longitudinal" }).click(); // back to full shell
    await page.getByRole("button", { name: "Condensação" }).click();
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(SHOTS, "estagio-condensacao.png") });

    await page.getByRole("button", { name: "Cristais" }).click();
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(SHOTS, "estagio-cristais.png") });

    await page.getByRole("button", { name: "Congelada (-196 °C)" }).click();
    await page.waitForTimeout(1100);
    await page.screenshot({ path: path.join(SHOTS, "estagio-congelada-196c.png") });

    // Dark Cryogenic Chamber macro of frost & crystals
    await page.getByRole("button", { name: "Câmara Criogênica" }).click();
    await page.getByRole("button", { name: "Castelo bronze" }).click();
    await page.waitForTimeout(1100);
    await page.screenshot({ path: path.join(SHOTS, "macro-cristais-camara-escura.png") });
    report.desktop.fpsFrozenActive = await measureFps(page, 1800);

    // Exploded view on Branco Gelo + Wireframe check
    await page.getByRole("button", { name: "Branco Gelo" }).click();
    await page.getByRole("button", { name: "Ambiente (+20 °C)" }).click();
    await page.getByRole("button", { name: "Vista geral" }).click();
    await page.getByRole("button", { name: "Vista explodida" }).click();
    await page.waitForTimeout(1100);
    await page.screenshot({ path: path.join(SHOTS, "vista-explodida.png") });

    await page.getByRole("button", { name: "Wireframe" }).click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(SHOTS, "wireframe-explodida.png") });
    await page.getByRole("button", { name: "Wireframe" }).click();

    // Automated Play Demo (wait deterministically for thaw/droplets stage, then finish cycle)
    await page.getByRole("button", { name: "Redefinir" }).click();
    await page.waitForTimeout(700);
    await page.getByRole("button", { name: "Reproduzir" }).click();
    await page.waitForFunction(() => (document.querySelector('[data-testid="cryo-phase-label"]')?.textContent || "").includes("Degelo"), null, { timeout: 22000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SHOTS, "demo-auto-degelo-gotas.png") });
    await page.waitForTimeout(3000);

    report.desktop.phaseAfterDemo = await page.locator('[data-testid="cryo-phase-label"]').textContent();
    report.desktop.fpsText = await page.locator('[data-testid="cryo-fps"]').textContent();
    report.errors.push(...errs);

    const videoObj = page.video();
    await ctx.close();
    if (videoObj) {
      const src = await videoObj.path();
      const dst = path.join(VIDEOS, "criogenico-desktop-1440x900.webm");
      if (fs.existsSync(dst)) fs.unlinkSync(dst);
      fs.renameSync(src, dst);
    }
  }

  // 3. Mobile validation + video (390x844, touch enabled)
  {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      recordVideo: { dir: VIDEOS, size: { width: 390, height: 844 } },
    });
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(`mobile pageerror: ${e.message}`));
    page.on("console", (m) => { if (m.type() === "error") errs.push(`mobile console: ${m.text()}`); });

    const t0 = Date.now();
    await page.goto(`${BASE_URL}/lab/criogenico`, { waitUntil: "load" });
    await waitStableCanvas(page);
    report.mobile.timeToFirstFpsMs = Date.now() - t0;

    // Switch to Mobile 2.75 MB GLB variant + inspect
    await page.getByRole("button", { name: "Controles 3D" }).click();
    await page.getByRole("button", { name: "Celular (2,75 MB)" }).click();
    await page.waitForTimeout(1400);
    await page.getByRole("button", { name: "Ocultar controles" }).click();
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(SHOTS, "hero-mobile-390x844.png") });
    report.mobile.fpsIdle = await measureFps(page, 1800);

    await page.getByRole("button", { name: "Controles 3D" }).click();
    await page.getByRole("button", { name: "Reproduzir" }).click();
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: "Ocultar controles" }).click();
    await page.waitForTimeout(6500);
    report.mobile.fpsDemo = await measureFps(page, 1800);
    await page.screenshot({ path: path.join(SHOTS, "mobile-demo-criogenia.png") });
    report.errors.push(...errs);

    const videoObj = page.video();
    await ctx.close();
    if (videoObj) {
      const src = await videoObj.path();
      const dst = path.join(VIDEOS, "criogenico-mobile-390x844.webm");
      if (fs.existsSync(dst)) fs.unlinkSync(dst);
      fs.renameSync(src, dst);
    }
  }

  // 4. Site 01 (/vitaminas) non-regression check
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(`site01 pageerror: ${e.message}`));
    await page.goto(`${BASE_URL}/vitaminas`, { waitUntil: "load" });
    await page.waitForTimeout(2500);
    const hasBrand = await page.locator("text=S. Tarif").count();
    const hasSig = await page.locator("text=Design e desenvolvimento por S. Tarif").count();
    await page.screenshot({ path: path.join(SHOTS, "nao-regressao-site01-vitaminas.png") });
    report.site01 = { ok: errs.length === 0 && hasBrand > 0 && hasSig > 0, hasBrand, hasSig, errs };
    await ctx.close();
  }

  await browser.close();
  fs.writeFileSync(path.join(OUT_DIR, "metricas-lab-criogenico.json"), JSON.stringify(report, null, 2));
  console.log("VALIDATION_OK", JSON.stringify({ desktopFps: report.desktop.fpsIdle, mobileFps: report.mobile.fpsIdle, site01: report.site01, errCount: report.errors.length }));
  if (report.errors.length > 0 || !report.site01.ok) process.exit(1);
}

main().catch((err) => { console.error(err); process.exit(1); });
