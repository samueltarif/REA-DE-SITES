const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
const { chromium } = createRequire(RAIZ + "/premium-web-lab/node_modules/x.js")("playwright");
const r = [];
for (const [w, h, d] of [[1366, 768, 1], [1920, 1000, 1], [1440, 860, 2]]) {
const b = await chromium.launch({ headless: false, args: ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11", "--window-size=1920,1080"] });
const pg = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d })).newPage(); const t0 = Date.now();
await pg.goto("http://127.0.0.1:3160/catalogo/generant-gdr"); while (!(await pg.evaluate("!!window.laboratorio?.pronto"))) await pg.waitForTimeout(50);
const carga = Date.now() - t0;
const x = await pg.evaluate(`(async()=>{const L=laboratorio,P=L.palco,esp=(m)=>new Promise(r=>setTimeout(r,m)),fps=async()=>{await esp(2000);P.quadros.length=0;await esp(3000);const q=P.quadros;return +(1000*(q.length-1)/(q.at(-1)-q[0])).toFixed(1)};
P.orb.autoRotate=true;P.orb.autoRotateSpeed=15;P.desenhar();const giro=await fps(),eg=P.escala;P.orb.autoRotate=false;await L.simular(true);const sim=await fps(),es=P.escala;L.tocar(false);L.simular(false);await esp(1500);const g=P.gl.getContext(),i=g.getExtension("WEBGL_debug_renderer_info");return {giro,escalaGiro:+eg.toFixed(2),sim,escalaSim:+es.toFixed(2),repouso:P.escala,gpu:g.getParameter(i.UNMASKED_RENDERER_WEBGL)}})()`);
console.log(JSON.stringify({ tela: `${w}x${h}@${d}`, carga, ...x })); await b.close(); }
