// M-F5.1: renderiza antes/depois no WebGL com a camera calibrada da foto. Uso: node foto.mjs <pasta>
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const { chromium } = createRequire(import.meta.url)(RAIZ + "/premium-web-lab/node_modules/playwright");
const ROOT = RAIZ, OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json" };
const OK = /docs.missao-f5-1-volante.scripts|f5-1-volante-herose.medicao_foto|premium-react-engine.(node_modules.three|public)/;
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (!OK.test(f) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(s); }).listen(3161, "127.0.0.1");
const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
const p = await b.newPage({ viewport: { width: 1300, height: 1300 } });
p.on("pageerror", (e) => console.log("ERRO", e.message));
await p.goto("http://127.0.0.1:3161/docs/missao-f5-1-volante/scripts/foto.html");
await p.waitForFunction(() => window.pronto, null, { timeout: 90000 });
const shot = (n) => p.locator("canvas").screenshot({ path: `${OUT}/${n}.png` });
for (const k of ["antes", "depois", "celular"]) {
  await p.evaluate((k) => window.foto(k, [250, 100, 760, 660], 100, 1.2), k); await shot(`topo-${k}`);
  await p.evaluate((k) => window.foto(k, [200, 1640, 900, 860], 0, 1.2), k); await shot(`base-${k}`);
  await p.evaluate((k) => window.livre(k, [0, -330, 345], [0, 0, 345], 20, 1000, 700), k); await shot(`perfil-${k}`);
  // Mesma vista da foto prateada do volante (inclinacao e giro ajustados a olho).
  await p.evaluate((k) => window.livre(k, [-172, -22, 660], [0, 0, 361], 21, 900, 800), k); await shot(`volante-${k}`);
  await p.evaluate((k) => window.livre(k, [60, -190, 560], [0, 0, 355], 24, 1000, 800), k); await shot(`cima-${k}`);
}
await b.close(); srv.close(); console.log("ok");
