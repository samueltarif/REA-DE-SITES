// M-F2: serve <raiz> em 127.0.0.1:3160 e grava os quadros WebGL em float32.
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const { chromium } = createRequire(import.meta.url)(RAIZ + "/premium-web-lab/node_modules/playwright");
const ROOT = RAIZ, OUT = ROOT + "/docs/missao-f2-valvula-v3";
const T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json" };
const ts = createRequire(RAIZ + "/premium-react-engine/package.json")("typescript");
fs.writeFileSync(OUT + "/cena/ggxPmrem.js", ts.transpileModule(fs.readFileSync(ROOT + "/premium-react-engine/src/engine/site/ggxPmrem.ts", "utf8"), { compilerOptions: { module: "ESNext", target: "ES2020" } }).outputText);
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (!/docs.missao-f2|premium-react-engine.(node_modules.three|public)/.test(f) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(s); }).listen(3160, "127.0.0.1");
const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
p.on("pageerror", (e) => console.log("ERRO", e.message)); p.on("console", (m) => m.type() === "error" && console.log("console", m.text()));
await p.goto("http://127.0.0.1:3160/docs/missao-f2-valvula-v3/cena/index.html" + (process.argv.includes("original") ? "?pmrem=original" : ""));
await p.waitForFunction(() => window.pronto, null, { timeout: 90000 });
console.log("materiais fora da lista:", await p.evaluate(() => window.nomesFaltando));
console.log("ms pre-filtro:", await p.evaluate(() => window.msPmrem));
const cfg = JSON.parse(fs.readFileSync(OUT + "/cena/cena.json"));
for (const n of Object.keys(cfg.quadros)) for (const k of ["luz", "rough", "albedo", "id"]) {
  fs.writeFileSync(`${OUT}/bruto/web_${n}_${k}.f32`, Buffer.from(await p.evaluate(([a, c]) => window.quadro(a, c), [n, k]), "base64"));
  if (k === "luz") await p.locator("canvas").screenshot({ path: `${OUT}/evidencias/web_${n}.png` });
}
await b.close(); srv.close(); console.log("ok");
