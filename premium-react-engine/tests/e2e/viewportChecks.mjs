import fs from "node:fs";
import path from "node:path";

export const VIEWPORTS = [
  { name: "desktop-1920", width: 1920, height: 1080 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "desktop-1366", width: 1366, height: 768 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-360", width: 360, height: 800 },
];

export async function runHomeScrollAndViewports(browser, baseUrl, outDir) {
  const results = [];
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
    });
    const page = await context.newPage();
    const consoleErrors = [];
    const failedUrls = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("requestfailed", (req) => {
      failedUrls.push(`${req.url()} :: ${req.failure()?.errorText}`);
    });

    await page.goto(baseUrl, { waitUntil: "load", timeout: 45000 });
    await page.waitForTimeout(4400);
    await page.waitForFunction(
      () => {
        const hero = document.querySelector(".hero");
        const btn = document.querySelector(".hero-button");
        const word = document.querySelector(".hero-header-word");
        return (
          hero &&
          btn &&
          word &&
          parseFloat(getComputedStyle(hero).opacity || "0") > 0.95 &&
          parseFloat(getComputedStyle(word).opacity || "0") > 0.95 &&
          parseFloat(getComputedStyle(btn).opacity || "0") > 0.95
        );
      },
      { timeout: 15000 },
    );
    await page.waitForTimeout(600);

    const metrics = await page.evaluate(() => {
      const h1 = document.querySelector("h1");
      const canvas = document.querySelector("canvas");
      const bodyBg = getComputedStyle(document.body).backgroundColor;
      const fontFamily = h1 ? getComputedStyle(h1).fontFamily : "";
      const overflowX =
        document.documentElement.scrollWidth > window.innerWidth + 2;
      return {
        hasH1: !!h1,
        h1Text: h1?.textContent?.trim() ?? "",
        hasCanvas: !!canvas,
        canvasSize: canvas
          ? { w: canvas.width, h: canvas.height }
          : { w: 0, h: 0 },
        bodyBg,
        fontFamily,
        overflowX,
      };
    });

    const shotPath = path.join(outDir, `home-${vp.name}.png`);
    await page.screenshot({ path: shotPath, fullPage: false });

    if (vp.name === "mobile-390") {
      await page.evaluate(() => window.scrollTo(0, window.innerHeight));
      await page.waitForTimeout(1000);
      await page.screenshot({
        path: path.join(outDir, "home-mobile-390-cans-section.png"),
        fullPage: false,
      });
    }

    results.push({
      viewport: vp.name,
      width: vp.width,
      height: vp.height,
      ...metrics,
      consoleErrors,
      failedUrls,
    });
    await context.close();
  }
  return results;
}

export async function runScrollJourneyRecording(browser, baseUrl, evidDir, shotDir) {
  fs.mkdirSync(evidDir, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: evidDir, size: { width: 1280, height: 720 } },
  });
  const page = await context.newPage();
  await page.goto(baseUrl, { waitUntil: "load", timeout: 45000 });
  await page.waitForTimeout(2200);

  const stops = [0, 0.25, 0.5, 0.75, 1.0, 0.45, 0];
  const scrollSnapshots = [];
  for (const frac of stops) {
    await page.evaluate((f) => {
      const maxY = Math.max(1, document.body.scrollHeight - window.innerHeight);
      window.scrollTo({ top: Math.round(maxY * f), behavior: "instant" });
    }, frac);
    await page.waitForTimeout(700);
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    scrollSnapshots.push({ frac, bodyBg: bg });
    if (frac === 0.5) {
      await page.screenshot({
        path: path.join(shotDir, "home-carousel-scroll-50.png"),
        fullPage: false,
      });
    }
    if (frac === 1.0) {
      await page.screenshot({
        path: path.join(shotDir, "home-bigtext-footer-100.png"),
        fullPage: false,
      });
    }
  }

  // Test Carousel flavor arrow button click
  await page.getByTestId("carousel-next-btn").click();
  await page.waitForTimeout(900);
  const flavorAfterNext = await page.locator(".carousel .text-wrapper p").textContent();
  await page.screenshot({
    path: path.join(shotDir, "home-carousel-flavor-swapped.png"),
    fullPage: false,
  });

  const videoPath = await page.video()?.path();
  await context.close();
  if (videoPath && fs.existsSync(videoPath)) {
    const dest = path.join(evidDir, "fizzi-home-scroll.webm");
    fs.copyFileSync(videoPath, dest);
    fs.unlinkSync(videoPath);
  }
  return { scrollSnapshots, flavorAfterNext: flavorAfterNext?.trim() ?? "" };
}
