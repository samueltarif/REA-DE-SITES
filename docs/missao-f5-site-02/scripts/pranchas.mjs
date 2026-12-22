// Comparativos das dez cenas: computador (1440x900), tablet (820x1180) e celular (390x844). uso: node pranchas.mjs <capturas> <saida.jpg>
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)(RAIZ + "/premium-web-lab/node_modules/playwright");
const [dir, out] = process.argv.slice(2);
const N = [["Presença", 0.1], ["Matéria", 1.45], ["Gesto", 2.5], ["Orvalho", 3.6], ["Congelamento", 4.55], ["−196 °C", 5.6], ["Interior", 6.75], ["Fluxo", 7.85], ["Anatomia", 8.58], ["Retorno", 9.5]];
const im = (d, s) => `<img src="data:image/png;base64,${fs.readFileSync(`${dir}/${d}-${s.toFixed(2)}.png`).toString("base64")}">`;
const html = `<style>body{margin:0;padding:36px;background:#e9edf1;font:500 19px Archivo,Segoe UI,sans-serif;color:#12181f;width:2500px}main{display:grid;grid-template-columns:1fr 1fr;gap:34px 40px}p{margin:0 0 9px}div{display:flex;gap:10px;align-items:flex-start}img{height:440px;display:block}</style><main>${N.map(([n, s], i) => `<section><p>${i + 1}. ${n}</p><div>${im("pc", s)}${im("tab", s)}${im("cel", s)}</div></section>`).join("")}</main>`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2572, height: 1200 } });
await p.setContent(html); await p.waitForTimeout(500); await p.screenshot({ path: out, fullPage: true, type: "jpeg", quality: 90 }); await b.close(); console.log("ok", out);
