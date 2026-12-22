const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new globalThis.URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");

const APP_DIR = RAIZ + "/premium-react-engine";
const OUT_DIR = RAIZ + "/docs/missao-f3-4-organicos/comparativos";
const URL = "http://127.0.0.1:3133/lab/vitaminas";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitServer(url, timeoutMs = 30000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try { const r = await fetch(url); if (r.status < 500) return; } catch {}
    await sleep(300);
  }
  throw new Error("Server timeout");
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const srv = spawn("node", ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3133"], { cwd: APP_DIR, stdio: "ignore" });
  try {
    await waitServer(URL);
    const browser = await chromium.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"] });
    try {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(URL, { waitUntil: "load", timeout: 30000 });
      await page.waitForSelector('[data-testid="telemetry-fps"]', { timeout: 20000 });
      await sleep(1200);

      // 1. Violeta (tampa + contraste do painel)
      await page.getByRole("button", { name: "Violeta" }).click();
      await sleep(900);
      await page.screenshot({ path: path.join(OUT_DIR, "antes-01-violeta-tampa-painel.png") });

      // 2. Água isolada (mancha circular no piso)
      await page.getByRole("button", { name: "Lavanda" }).click();
      await page.selectOption("#comp-filter", "agua");
      await sleep(900);
      await page.screenshot({ path: path.join(OUT_DIR, "antes-02-agua-mancha-piso.png") });

      // 3. Morango cortado + gomas (ANTES)
      await page.selectOption("#comp-filter", "todos");
      await page.getByRole("button", { name: "Frontal" }).click();
      await sleep(900);
      await page.screenshot({ path: path.join(OUT_DIR, "antes-03-frutas-e-gomas.png") });
    } finally {
      await browser.close();
    }
  } finally {
    try { srv.kill(); } catch {}
  }
  console.log("ANTES_CAPTURED_OK");
}
main().catch((e) => { console.error(e); process.exit(1); });
