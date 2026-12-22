// Grava a demonstração corrigida (ida, volta e controles manuais) em WebM para revisão humana.
// Uso: node video.mjs 1440x900   (servidor em REG_URL)
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from "node:fs";
import { createRequire } from "node:module";
import { BASE, OUT, sleep } from "./lib.mjs";

const require = createRequire(RAIZ + "/premium-web-lab/package.json");
const { chromium } = require("playwright");
const [w, h] = (process.argv[2] || "1440x900").split("x").map(Number);
const dir = `${OUT}/video/tmp-${w}x${h}`;
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chromium", headless: true, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 640, hasTouch: w < 640, recordVideo: { dir, size: { width: w, height: h } } });
const page = await ctx.newPage();
const click = (name) => page.getByRole("button", { name, exact: true }).first().click();
const pct = () => page.evaluate(() => +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", ""));
await page.goto(BASE, { waitUntil: "load" });
await sleep(5000);
const open = async () => { if (await page.getByRole("button", { name: "Abrir Controles 3D" }).count()) await click("Abrir Controles 3D"); await sleep(300); };
const close = async () => { for (const n of ["Ocultar", "Recolher"]) if (await page.getByRole("button", { name: n, exact: true }).count()) await click(n); };
await open(); await click("Reiniciar"); await close();
await page.waitForFunction(() => +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", "") >= 100, null, { timeout: 30000 });
await sleep(1200);
await open(); await click("Inverter movimento"); await close();
await page.waitForFunction(() => +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", "") <= 0, null, { timeout: 30000 });
await sleep(1200);
await open();
for (const b of ["Abrir Tampa", "Dispersar Gomas"]) { await click(b); await sleep(2600); }
await click("Recolher Gomas"); await sleep(2600);
await click("Fechar Tampa"); await sleep(2200);
await click("Separar Peças"); await sleep(2200);
await click("Redefinir tudo"); await sleep(2500);
console.log("progresso final", await pct());
const video = page.video();
await ctx.close();
const src = await video.path();
const dst = `${OUT}/video/${process.env.VIDEO_NAME || "demonstracao-corrigida"}-${w}x${h}.webm`;
fs.copyFileSync(src, dst);
fs.rmSync(dir, { recursive: true, force: true });
await browser.close();
console.log(dst, (fs.statSync(dst).size / 1048576).toFixed(2), "MB");
