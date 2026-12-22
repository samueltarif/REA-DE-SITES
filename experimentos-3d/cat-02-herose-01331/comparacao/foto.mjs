// Renderiza a 01331 no WebGL com a câmera calibrada da vista.jpg e em vistas livres. Uso: node foto.mjs <pasta>
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const { chromium } = createRequire(import.meta.url)(RAIZ + "/premium-web-lab/node_modules/playwright");
const ROOT = RAIZ, OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json" };
const OK = /cat-02-herose-01331.(comparacao|glb|medicao_foto)|premium-react-engine.(node_modules.three|public.hdr|public.models.s-tarif-industrial)/;
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (!OK.test(f) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(s); }).listen(3162, "127.0.0.1");
const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
const p = await b.newPage({ viewport: { width: 1500, height: 1500 } });
p.on("pageerror", (e) => console.log("ERRO", e.message)); p.on("console", (m) => ["error", "warning"].includes(m.type()) && !/favicon|404/.test(m.text()) && console.log(m.type(), m.text()));
await p.goto("http://127.0.0.1:3162/experimentos-3d/cat-02-herose-01331/comparacao/foto.html");
await p.waitForFunction(() => window.pronto, null, { timeout: 90000 });
const foto = async (n, a) => { await p.evaluate((a) => window.foto(...a), a); await p.locator("canvas").screenshot({ path: `${OUT}/${n}.png` }); };
const livre = async (n, a) => { await p.evaluate((a) => window.livre(...a), a); await p.locator("canvas").screenshot({ path: `${OUT}/${n}.png` }); };
for (const k of ["desktop", "mobile"]) {
  await foto(`mascara-${k}`, [k, [0, 0, 615, 887], 1]);
  await foto(`foto-${k}`, [k, [0, 0, 615, 887], 1.6]);
  await foto(`topo-${k}`, [k, [60, 30, 460, 420], 2]);
  await livre(`perfil-${k}`, [k, [0, -900, 48], [0, 0, 48], 13, 900, 1160]);
  await livre(`plaqueta-${k}`, [k, [260, -560, 190], [0, -12, 45], 19, 1100, 1200, 0, true]);
}
await livre("perfil-aberta", ["desktop", [0, -900, 48], [0, 0, 48], 13, 900, 1160, 1]);
await livre("lado", ["desktop", [900, 0, 48], [0, 0, 48], 13, 900, 1160]);
await livre("cima", ["desktop", [-60, -200, 420], [0, 0, 118], 16, 1000, 900]);
await livre("base", ["desktop", [330, -520, -160], [0, 0, 5], 12, 1100, 900]);
for (const [i, a] of [0, .1, .2].entries()) await livre(`giro-${i}`, ["desktop", [260, -560, 330], [0, 0, 100], 13, 700, 600, a]);
await livre("explodida", ["desktop", [900, -1500, 420], [0, 0, 135], 13, 800, 1400, 0, false, 1]);
if (process.argv[3] === "luz") for (const g of [0, 45, 90, 135, 180, 225, 270, 315]) { await p.evaluate((g) => window.luz(g), g); await foto(`luz-${g}`, ["desktop", [0, 0, 615, 887], 1]); }
console.log("01321 caixa mm", JSON.stringify(await p.evaluate(() => window.irma([0, -2600, 205], [0, 0, 205], 10, 900, 1160)))); await p.locator("canvas").screenshot({ path: `${OUT}/irma-perfil.png` });
await b.close(); srv.close(); console.log("ok");
