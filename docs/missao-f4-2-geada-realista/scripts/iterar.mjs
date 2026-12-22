// M-F4.2 — captura rápida para ciclos de refinamento.
// Uso: node iterar.mjs <pasta> <nome:cam:luz:congelamento> [...]   ex.: node iterar.mjs ciclo1 macro:macro:grafite:1
import fs from "node:fs";
import path from "node:path";
import { chromium, GPU_ARGS, openLab, ROOT, shot, state } from "./lib.mjs";

const dir = path.join(ROOT, "capturas", process.argv[2] || "iter");
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ headless: true, args: GPU_ARGS });
const { page, errors } = await openLab(browser);
for (const spec of process.argv.slice(3)) {
  const [name, cam, light, freeze, extra] = spec.split(":");
  await state(page, { cam, light, freeze: Number(freeze), cut: extra === "corte", open: extra === "corte" ? 1 : 0, thaw: extra?.startsWith("degelo") ? Number(extra.slice(6)) : 0 });
  await shot(page, path.join(dir, `${name}.png`));
  console.log("ok", name);
}
if (errors.length) console.log("ERROS:", errors.slice(0, 5).join("\n"));
await browser.close();
