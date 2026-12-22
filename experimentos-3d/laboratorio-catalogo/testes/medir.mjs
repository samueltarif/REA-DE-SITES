const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
const { chromium } = createRequire(RAIZ + "/premium-web-lab/node_modules/x.js")("playwright");
const out = [];
for (const [nome, w, h, dpr, slug] of [["computador", 1920, 1080, 1, "generant-gdr"], ["computador-2x", 1440, 860, 2, "generant-gdr"], ["celular", 390, 844, 2, "generant-gdr"], ["herose", 1920, 1080, 1, "herose-01331"]]) {
  const b = await chromium.launch({ headless: process.argv[2] !== "visivel", args: ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11", "--enable-precise-memory-info"] });
  const pg = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr })).newPage(); let bytes = 0; const erros = [];
  pg.on("console", (m) => ["error", "warning"].includes(m.type()) && erros.push(m.text().slice(0, 200))); pg.on("pageerror", (e) => erros.push(e.message));
  pg.on("response", async (r) => { bytes += Number(r.headers()["content-length"] ?? 0); });
  const t0 = Date.now(); await pg.goto(`http://127.0.0.1:3160/catalogo/${slug}`);
  while (!(await pg.evaluate("!!window.laboratorio?.pronto"))) await pg.waitForTimeout(50);
  const carga = Date.now() - t0;
  const r = await pg.evaluate(`(async()=>{const L=laboratorio,P=L.palco,esp=(ms)=>new Promise(r=>setTimeout(r,ms));
    const med=async(fn,ms)=>{await fn();await esp(700);P.quadros.length=0;await esp(ms);const q=P.quadros,d=q.slice(1).map((t,i)=>t-q[i]).sort((a,b)=>a-b);return {fps:+(1000*(q.length-1)/(q.at(-1)-q[0])).toFixed(1),p95ms:+d[Math.floor(d.length*.95)].toFixed(1)}};
    await esp(500);P.quadros.length=0;await esp(1500);const parado=P.quadros.length;
    const giro=await med(()=>{P.orb.autoRotate=true;P.orb.autoRotateSpeed=20;P.orb.addEventListener("change",()=>P.desenhar());P.desenhar()},4000);P.orb.autoRotate=false;
    const sim=await med(()=>L.simular(true),4000);const i=P.gl.info;
    const gpuTex=[...new Set((()=>{const s=[];P.cena.traverse(o=>{const m=o.userData?.mat;if(m)for(const k of ["map","normalMap","roughnessMap"])if(m[k])s.push(m[k].source)});return s})())].reduce((a,s)=>a+s.data.width*s.data.height*4*1.333,0)/1048576;
    let geo=0;P.cena.traverse(o=>{if(o.isMesh&&o.geometry){for(const a of Object.values(o.geometry.attributes))geo+=a.array?.byteLength??0;geo+=o.geometry.index?.array.byteLength??0}});
    const quadroMs=(()=>{const g=P.gl.getContext();const t=performance.now();for(let k=0;k<20;k++){P.gl.render(P.cena,P.cam);g.finish()}return +((performance.now()-t)/20).toFixed(2)})();
    return {quadrosParado:parado,giro,sim,quadroMs,desenhos:i.render.calls,triangulos:i.render.triangles,texturasMB:+gpuTex.toFixed(1),geometriaMB:+(geo/1048576).toFixed(1),heapMB:+(performance.memory.usedJSHeapSize/1048576).toFixed(0),rolagemH:document.documentElement.scrollWidth>innerWidth}})()`);
  out.push({ nome, tela: `${w}x${h}@${dpr}`, cargaMs: carga, transferidoMB: +(bytes / 1048576).toFixed(2), ...r, erros });
  await b.close();
}
console.log(JSON.stringify(out, null, 1));
