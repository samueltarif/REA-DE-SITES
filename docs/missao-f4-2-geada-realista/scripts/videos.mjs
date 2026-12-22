// M-F4.2 — vídeos: congelamento → degelo (varredura determinística dos controles) e fluxo interno.
import fs from "node:fs";
import path from "node:path";
import { BASE, chromium, GPU_ARGS, ready, ROOT, setRange, state } from "./lib.mjs";

const OUT = path.join(ROOT, "videos");
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ headless: true, args: GPU_ARGS });
const offsets = {};
const HIDE = "aside,[class*=\"md:max-w-[300px]\"]{opacity:0!important;visibility:hidden!important}";

async function record(name, body) {
  const vp = { width: 1280, height: 800 };
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, recordVideo: { dir: OUT, size: vp } });
  const page = await ctx.newPage();
  const t0 = Date.now();
  await page.goto(`${BASE}/lab/criogenico`, { waitUntil: "domcontentloaded", timeout: 240000 });
  await ready(page);
  // O início útil (após a carga) é registrado para aparar o vídeo (a carga não entra na evidência).
  await body(page, () => (offsets[name] = (Date.now() - t0) / 1000));
  const v = page.video();
  await ctx.close();
  const dest = path.join(OUT, `${name}.webm`);
  fs.renameSync(await v.path(), dest);
  console.log("ok", dest, fs.statSync(dest).size);
}

async function sweep(page, idx, from, to, ms) {
  const steps = Math.round(ms / 80);
  for (let i = 0; i <= steps; i++) {
    await setRange(page, idx, from + ((to - from) * i) / steps);
    await page.waitForTimeout(80);
  }
}

await record("congelamento-degelo", async (page, mark) => {
  await state(page, { cam: "macro", light: "grafite", freeze: 0, wait: 2500 });
  await page.addStyleTag({ content: HIDE });
  mark();
  await sweep(page, 1, 0, 1, 12000); // etapas 1–9: umidade, gotas, geada, acúmulo, −196 °C
  await page.waitForTimeout(2500);
  await sweep(page, 2, 0, 1, 9000); // etapa 10: degelo, gotas e escoamento
  await page.waitForTimeout(1500);
});

await record("congelamento-valvula-completa", async (page, mark) => {
  await state(page, { cam: "geral", light: "grafite", freeze: 0, wait: 2500 });
  await page.addStyleTag({ content: HIDE });
  mark();
  await sweep(page, 1, 0, 1, 9000);
  await page.waitForTimeout(2000);
  await sweep(page, 2, 0, 1, 6000);
});

await record("fluxo-interno", async (page, mark) => {
  await state(page, { cam: "corte", light: "escuro", cut: true, open: 0, wait: 2500 });
  await page.addStyleTag({ content: HIDE });
  mark();
  await sweep(page, 0, 0, 1, 4000); // abertura do obturador: o filete acompanha a folga
  await page.waitForTimeout(7000);
  await sweep(page, 0, 1, 0.25, 3000);
  await page.waitForTimeout(3000);
});
await browser.close();
fs.writeFileSync(path.join(OUT, "inicio-util.json"), JSON.stringify(offsets, null, 2));
