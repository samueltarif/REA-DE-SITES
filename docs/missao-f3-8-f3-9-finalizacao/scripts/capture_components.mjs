const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");

const [mode = "antes", port = "3150"] = process.argv.slice(2);
const APP = RAIZ + "/premium-react-engine";
const OUT = path.join(RAIZ + "/docs/missao-f3-8-f3-9-finalizacao", mode);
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

async function setPanel(page, visible) {
  const aside = page.locator('aside[aria-label="Controles do Laboratório 3D"]');
  const isOpen = await aside.isVisible().catch(() => false);
  if (visible && !isOpen) {
    await page.getByRole("button", { name: "Abrir Controles 3D" }).click();
    await sleep(250);
  } else if (!visible && isOpen) {
    await aside.locator("button").first().click();
    await sleep(250);
  }
}

async function snap(page, filename) {
  await setPanel(page, false);
  await sleep(350);
  await page.screenshot({ path: path.join(OUT, filename) });
  await setPanel(page, true);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = spawn("node", ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port], { cwd: APP, stdio: "ignore" });
  try {
    await waitServer(`http://127.0.0.1:${port}/lab/vitaminas`);
    const browser = await chromium.launch({ headless: true, args: GPU });
    try {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(`http://127.0.0.1:${port}/lab/vitaminas`, { waitUntil: "domcontentloaded" });
      await page.waitForSelector("canvas", { timeout: 45000 });
      await sleep(2400);

      await snap(page, "01-produto-completo-lab.png");

      await page.getByRole("button", { name: "Gomas Internas" }).click();
      await page.getByRole("button", { name: "Dispersar Gomas" }).click();
      await sleep(1600);
      await snap(page, "02-gomas-macro.png");
      await page.getByRole("button", { name: "Recolher Gomas" }).click();
      await sleep(900);

      await page.getByRole("button", { name: "Tampa Cromada" }).click();
      await sleep(1000);
      await snap(page, "03-tampa-macro.png");

      await page.getByRole("button", { name: "Rótulo S. Tarif" }).click();
      await sleep(1000);
      await snap(page, "04-rotulo-macro.png");

      await page.getByRole("button", { name: "Frontal" }).click();
      await page.selectOption("#comp-filter", "frasco");
      await sleep(900);
      await snap(page, "05-frasco-isolado.png");

      await page.selectOption("#comp-filter", "frutas");
      await sleep(900);
      await snap(page, "06-frutas-isoladas.png");

      await page.selectOption("#comp-filter", "agua");
      await sleep(900);
      await snap(page, "07-agua-isolada.png");
      await ctx.close();

      const sctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const sp = await sctx.newPage();
      await sp.goto(`http://127.0.0.1:${port}/vitaminas`, { waitUntil: "domcontentloaded" });
      await sp.waitForSelector('[data-testid="site-loader"]', { state: "detached", timeout: 45000 });
      await sleep(1600);
      await sp.screenshot({ path: path.join(OUT, "08-site-hero-completo.png") });
      await sp.evaluate(() => {
        const el = document.querySelector("#gomas");
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 60, behavior: "instant" });
      });
      await sleep(1100);
      await sp.screenshot({ path: path.join(OUT, "09-site-gomas-close.png") });
      await sctx.close();
    } finally { await browser.close(); }
  } finally { try { srv.kill(); } catch {} }
  console.log("COMPONENTS_CAPTURED:", mode, OUT);
}

main().catch((e) => { console.error(e); process.exit(1); });
