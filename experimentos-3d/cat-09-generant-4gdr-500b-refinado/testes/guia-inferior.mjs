// Corte ampliado da parte inferior. Uso: node guia-inferior.mjs <pasta de saida> [pasta com os GLBs de outra versao]
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const { chromium } = createRequire(RAIZ + "/premium-web-lab/node_modules/x.js")("playwright");
const [saida, outra] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
const pg = await (await b.newContext({ viewport: { width: 1536, height: 868 }, deviceScaleFactor: 4 })).newPage();
const erros = []; pg.on("pageerror", (e) => erros.push(e.message)); pg.on("console", (m) => m.type() === "error" && erros.push(m.text()));
if (outra) await pg.route(/(computador|corte)\.glb/, (r) => r.fulfill({ body: readFileSync(`${outra}/generant-4gdr-500b-v-c-refinado-${/corte/.test(r.request().url()) ? "corte" : "computador"}.glb`), contentType: "model/gltf-binary" }));
await pg.goto("http://127.0.0.1:3160/catalogo/generant-gdr"); while (!(await pg.evaluate("!!window.laboratorio?.pronto"))) await pg.waitForTimeout(100);
await pg.evaluate("(async()=>{await laboratorio.cortar(true);document.querySelector('[data-vista=frontal]').click()})()"); await pg.waitForTimeout(2000);
const cx = await pg.locator("#palco").boundingBox();
await pg.mouse.move(cx.x + cx.width / 2, cx.y + cx.height * 0.78);
for (let i = 0; i < 7; i++) { await pg.mouse.wheel(0, -240); await pg.waitForTimeout(150); }
await pg.waitForTimeout(1500);
await pg.locator("#palco").screenshot({ path: saida + (outra ? "/antes.png" : "/depois.png") });
if (!outra) { // obturador aberto na simulacao: anel e mola acompanham
  await pg.evaluate("(async()=>{const L=laboratorio;await L.simular(true);L.tocar(false);for(let i=0;i<40;i++){L.tempo(.3+i*.002,true);await new Promise(r=>setTimeout(r,16))}})()"); await pg.waitForTimeout(1200);
  await pg.locator("#palco").screenshot({ path: saida + "/aberto.png" });
}
console.log(outra ? "antes" : "depois", "erros", erros.length, erros.slice(0, 3)); await b.close();
