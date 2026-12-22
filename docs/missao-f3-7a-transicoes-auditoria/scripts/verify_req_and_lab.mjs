const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PORT = "3149";
const APP = RAIZ + "/premium-react-engine";
const OUT = RAIZ + "/docs/missao-f3-7a-transicoes-auditoria/requisitos-execucao";

async function waitServer(url, ms = 45000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try { const r = await fetch(url); if (r.status < 500) return; } catch {}
    await sleep(300);
  }
  throw new Error("Timeout");
}

const srv = spawn("node", ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", PORT], { cwd: APP, stdio: "ignore" });
try {
  await waitServer(`http://127.0.0.1:${PORT}/vitaminas`);
  const reqOut = execFileSync("node", [RAIZ + "/ferramentas/verificar-requisitos-site/verificar_execucao.mjs", `http://127.0.0.1:${PORT}/vitaminas`, "--saida", OUT], { encoding: "utf8" });
  console.log("=== VERIFICAR_EXECUCAO ===");
  console.log(reqOut.trim());

  const browser = await chromium.launch({ headless: true, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errs = [];
    page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(`http://127.0.0.1:${PORT}/lab/vitaminas`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("canvas", { timeout: 30000 });
    await sleep(1800);
    const lab = await page.evaluate(() => ({ hasCanvas: !!document.querySelector("canvas"), lang: document.documentElement.lang, title: document.title }));
    console.log("=== LAB_REGRESSION ===", JSON.stringify({ ...lab, errors: errs.length, errs }));
    if (errs.length > 0 || !lab.hasCanvas) process.exit(1);
  } finally { await browser.close(); }
} finally { try { srv.kill(); } catch {} }
