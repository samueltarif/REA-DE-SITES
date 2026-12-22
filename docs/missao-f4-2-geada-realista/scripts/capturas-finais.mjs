// M-F4.2 — capturas finais (1440×900, DPR 1) com os mesmos ângulos da F4.1 para comparação direta.
import fs from "node:fs";
import path from "node:path";
import { chromium, GPU_ARGS, openLab, ROOT, shot, state } from "./lib.mjs";

const OUT = path.join(ROOT, "capturas", "final");
fs.mkdirSync(OUT, { recursive: true });
const SHOTS = [
  ["01-macro-geada-realista", { cam: "macro", light: "grafite", freeze: 1 }],
  ["02-macro-25", { cam: "macro", light: "grafite", freeze: 0.25 }],
  ["03-macro-50", { cam: "macro", light: "grafite", freeze: 0.5 }],
  ["04-macro-75", { cam: "macro", light: "grafite", freeze: 0.75 }],
  ["05-macro-100", { cam: "macro", light: "grafite", freeze: 1 }],
  ["06-degelo-30", { cam: "macro", light: "grafite", freeze: 1, thaw: 0.3 }],
  ["07-degelo-60", { cam: "macro", light: "grafite", freeze: 1, thaw: 0.6 }],
  ["08-valvula-completa-congelada-claro", { cam: "geral", light: "claro", freeze: 1 }],
  ["09-valvula-completa-congelada-grafite", { cam: "geral", light: "grafite", freeze: 1 }],
  ["10-angulo-referencia-congelada", { cam: "referencia", light: "grafite", freeze: 1 }],
  ["11-castelo-parafusos-claro", { cam: "castelo", light: "claro", freeze: 1 }],
  ["12-castelo-parafusos-grafite", { cam: "castelo", light: "grafite", freeze: 1 }],
  ["13-corpo-congelado-escuro", { cam: "corpo", light: "escuro", freeze: 1 }],
  ["14-corpo-sem-gravacao-repouso", { cam: "corpo", light: "titanio", freeze: 0 }],
  ["15-fluxo-interno", { cam: "corte", light: "claro", cut: true, open: 1 }],
  ["16-fluxo-interno-escuro", { cam: "corte", light: "escuro", cut: true, open: 1 }],
  ["17-vista-explodida", { cam: "geral", light: "claro", explode: true }],
];
const browser = await chromium.launch({ headless: true, args: GPU_ARGS });
const { page, errors } = await openLab(browser);
for (const [name, s] of SHOTS) {
  await state(page, { wait: 4000, ...s });
  await shot(page, path.join(OUT, `${name}.png`));
  console.log("ok", name);
}
console.log("erros de console/página:", errors.length ? errors.slice(0, 5) : "nenhum");
await browser.close();
