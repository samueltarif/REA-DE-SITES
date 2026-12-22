// uso: node prancha.mjs saida.png largura colunas arq1 legenda1 ...
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)(RAIZ + "/premium-web-lab/node_modules/playwright");
const [out, w, cols, ...r] = process.argv.slice(2); const it = []; for (let i = 0; i < r.length; i += 2) it.push([r[i], r[i + 1]]);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: 600 } });
const mime = (f) => (f.endsWith(".jpg") ? "jpeg" : "png");
await p.setContent(`<body style="margin:0;background:#1b1e22;color:#e8edf2;font:15px system-ui"><div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:10px;padding:10px">${it.map(([f, l]) => `<figure style="margin:0"><img style="width:100%;display:block" src="data:image/${mime(f)};base64,${fs.readFileSync(f).toString("base64")}"><figcaption style="padding:6px 2px">${l}</figcaption></figure>`).join("")}</div>`);
await p.waitForTimeout(500); await p.screenshot({ path: out, fullPage: true, ...(out.endsWith("jpg") ? { type: "jpeg", quality: 86 } : {}) }); await b.close();
