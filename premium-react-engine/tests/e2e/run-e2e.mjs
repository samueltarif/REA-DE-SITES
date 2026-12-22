const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import {
  runHomeScrollAndViewports,
  runScrollJourneyRecording,
} from "./viewportChecks.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3100";
const DOC_ROOT = RAIZ + "/docs/missao-03-1c-fizzi-engine";
const SHOT_DIR = path.join(DOC_ROOT, "screenshots");
const EVID_DIR = path.join(DOC_ROOT, "evidencias");
const METRIC_DIR = path.join(DOC_ROOT, "metricas");
const TEST_DIR = path.join(DOC_ROOT, "testes");

async function testProductLab(browser) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: EVID_DIR, size: { width: 1280, height: 720 } },
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });

  await page.goto(`${BASE_URL}/lab/product`, { waitUntil: "load" });
  await page.waitForTimeout(1800);

  await page.getByTestId("flavor-btn-lemonLime").click();
  await page.getByTestId("lighting-btn-field").click();
  await page.getByTestId("camera-preset-tab").click();
  await page.waitForTimeout(1000);

  const activeFlavor = await page.getByTestId("active-flavor-name").textContent();
  const telemetry = await page.getByTestId("product-telemetry").textContent();
  await page.screenshot({ path: path.join(SHOT_DIR, "lab-product-lemon-tab.png") });

  await page.getByTestId("reset-camera-btn").click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(SHOT_DIR, "lab-product-reset.png") });

  // Mobile check on /lab/product
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(SHOT_DIR, "lab-product-mobile-390.png") });

  const videoPath = await page.video()?.path();
  await context.close();
  if (videoPath && fs.existsSync(videoPath)) {
    const dest = path.join(EVID_DIR, "lab-product-flow.webm");
    fs.copyFileSync(videoPath, dest);
    fs.unlinkSync(videoPath);
  }
  return { activeFlavor, telemetry, consoleErrors };
}

async function testRenderingLab(browser) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });

  await page.goto(`${BASE_URL}/lab/rendering`, { waitUntil: "load" });
  await page.waitForTimeout(1800);

  await page.getByTestId("quality-btn-ultra").click();
  await page.waitForTimeout(800);
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(1500);
  const persistedMode = await page.getByTestId("requested-quality-mode").textContent();

  await page.getByTestId("hdri-field-btn").click();
  await page.getByTestId("reduced-motion-toggle").click();
  await page.waitForTimeout(900);
  const telemetry = await page.getByTestId("rendering-telemetry").textContent();
  await page.screenshot({ path: path.join(SHOT_DIR, "lab-rendering-ultra-field.png") });

  // WebGL fallback simulation check
  await page.getByTestId("webgl-fallback-toggle").click();
  await page.waitForTimeout(400);
  const fallbackVisible = await page.getByTestId("webgl-fallback").isVisible();
  await page.screenshot({ path: path.join(SHOT_DIR, "lab-rendering-webgl-fallback.png") });

  await context.close();
  return { persistedMode, telemetry, fallbackVisible, consoleErrors };
}

async function main() {
  for (const dir of [SHOT_DIR, EVID_DIR, METRIC_DIR, TEST_DIR]) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true });
  try {
    const viewports = await runHomeScrollAndViewports(browser, BASE_URL, SHOT_DIR);
    const scrollRun = await runScrollJourneyRecording(browser, BASE_URL, EVID_DIR, SHOT_DIR);
    const productLab = await testProductLab(browser);
    const renderingLab = await testRenderingLab(browser);

    const summary = {
      timestamp: new Date().toISOString(),
      baseUrl: BASE_URL,
      viewports,
      scrollRun,
      productLab,
      renderingLab,
    };

    fs.writeFileSync(
      path.join(TEST_DIR, "e2e-runtime-report.json"),
      JSON.stringify(summary, null, 2),
    );
    console.log("E2E_SUCCESS", JSON.stringify({
      viewportCount: viewports.length,
      overflowXAny: viewports.some((v) => v.overflowX),
      totalConsoleErrors:
        viewports.reduce((a, v) => a + v.consoleErrors.length, 0) +
        productLab.consoleErrors.length +
        renderingLab.consoleErrors.length,
      flavorAfterNext: scrollRun.flavorAfterNext,
      productFlavor: productLab.activeFlavor,
      persistedQualityMode: renderingLab.persistedMode,
      fallbackVisible: renderingLab.fallbackVisible,
    }));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error("E2E_FAILED:", err);
  process.exit(1);
});
