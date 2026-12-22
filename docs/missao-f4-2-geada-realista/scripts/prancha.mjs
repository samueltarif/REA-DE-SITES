// M-F4.2 — monta pranchas (comparativos lado a lado) renderizando HTML no Chromium.
// Uso: node prancha.mjs <saida.jpg> <colunas> <largura> <img|rótulo> [...]   (rótulo após "|")
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./lib.mjs";

const [out, colsArg, widthArg, ...items] = process.argv.slice(2);
const cols = Number(colsArg), w = Number(widthArg);
const cells = items.map((it) => {
  const [file, label = ""] = it.split("|");
  const src = pathToFileURL(path.resolve(file)).href;
  return `<figure><img src="${src}"><figcaption>${label}</figcaption></figure>`;
}).join("");
const html = `<html lang="pt-BR"><body style="margin:0;background:#111;font:600 15px system-ui;color:#eee">
<div style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:6px;padding:6px">${cells}</div>
<style>figure{margin:0}img{width:${w}px;height:${Math.round(w * 0.6)}px;object-fit:cover;display:block}figcaption{padding:4px 2px}</style></body></html>`;
const tmp = path.join(path.dirname(path.resolve(out)), "_prancha.html");
fs.writeFileSync(tmp, html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: cols * (w + 6) + 6, height: 400 } });
await page.goto(pathToFileURL(tmp).href);
await page.waitForLoadState("load");
await page.screenshot({ path: out, fullPage: true, type: "jpeg", quality: 88 });
await browser.close();
fs.unlinkSync(tmp);
console.log("prancha", out);
