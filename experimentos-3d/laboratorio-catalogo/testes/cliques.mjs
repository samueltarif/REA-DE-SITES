const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
const { chromium } = createRequire(RAIZ + "/premium-web-lab/node_modules/x.js")("playwright");
for (const [w, h] of [[1440, 860], [390, 844]]) for (const slug of ["generant-gdr", "herose-01331"]) {
  const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
  const pg = await b.newPage({ viewport: { width: w, height: h } }); const erros = [], ok = [], mal = [];
  pg.on("console", (m) => ["error", "warning"].includes(m.type()) && erros.push(m.text().slice(0, 200))); pg.on("pageerror", (e) => erros.push(e.message));
  await pg.goto(`http://127.0.0.1:3160/catalogo/${slug}`); while (!(await pg.evaluate("!!window.laboratorio?.pronto"))) await pg.waitForTimeout(100);
  const v = (nome, c) => (c ? ok : mal).push(nome), J = (x) => pg.evaluate(x), clique = async (s, ms = 900) => { await pg.click(s); await pg.waitForTimeout(ms); };
  const pos = () => J("laboratorio.palco.cam.position.toArray().map(x=>+x.toFixed(2)).join()");
  const cx = await pg.locator("#tela").boundingBox(), mx = cx.x + cx.width / 2, my = cx.y + cx.height / 2;
  let a = await pos(); await pg.mouse.move(mx, my); await pg.mouse.down(); await pg.mouse.move(mx + 200, my + 40, { steps: 8 }); await pg.mouse.up(); await pg.waitForTimeout(500); v("girar", a !== await pos());
  a = await J("laboratorio.palco.cam.position.distanceTo(laboratorio.palco.orb.target)"); await pg.mouse.move(mx, my); await pg.mouse.wheel(0, -400); await pg.waitForTimeout(500); v("zoom", a > await J("laboratorio.palco.cam.position.distanceTo(laboratorio.palco.orb.target)"));
  for (const q of ["frontal", "lateral", "superior", "perspectiva"]) { a = await pos(); await clique(`[data-vista=${q}]`); v("vista " + q, a !== await pos()); }
  await clique("#bSeparar", 1900); v("separar", await J("laboratorio.modelo.separa===1")); await clique("#bSeparar", 1900); v("montar de volta", await J("laboratorio.modelo.separa===0"));
  await clique("#bCorte"); v("corte", await J("laboratorio.modelo.emCorte")); await clique("#bCorte"); v("sem corte", !(await J("laboratorio.modelo.emCorte")));
  await clique("#bSimular", 3500); v("simulação avança", await J("laboratorio.sim.t>0.1")); await clique("#tocar"); a = await J("laboratorio.sim.t"); await pg.waitForTimeout(300); v("pausa", a === await J("laboratorio.sim.t"));
  await clique("#bSimular"); v("repouso exato", await J("[...laboratorio.modelo.niveis[laboratorio.modelo.nivel].nos.values()].every(n=>n.o.name==='Plaqueta_Codigo'||n.o.position.distanceTo(n.base)<1e-9)")); await clique("#bCorte");
  await clique("#bPlaca"); v("ocultar plaqueta", !(await J("laboratorio.modelo.placa"))); await clique("#bPlaca"); v("exibir plaqueta", await J("laboratorio.modelo.placa"));
  await clique("button[data-luz=escura]"); v("luz escura", await J("document.body.dataset.luz==='escura'")); await clique("button[data-luz=clara]"); v("luz clara", await J("document.body.dataset.luz==='clara'"));
  const n = await pg.locator("[data-peca]").count(); let certas = 0; for (let i = 0; i < n; i++) { await pg.locator("[data-peca]").nth(i).click(); await pg.waitForTimeout(120); if (await J(`laboratorio.modelo.isolada===laboratorio.p.pecas[${i}].id`)) certas++; } v(`peças ${certas}/${n}`, certas === n);
  await clique("#fFechar"); v("ver conjunto", await J("laboratorio.modelo.isolada===null")); await pg.mouse.click(mx, my); await pg.waitForTimeout(300); v("clicar na peça", await J("!!laboratorio.modelo.isolada")); await clique("#fFechar");
  for (const r of await J("laboratorio.p.referencias.map(r=>r.id)")) { await clique(`[data-ref=${r}]`, 1500); v("comparar " + r, await J(`laboratorio.comp.atual?.id==='${r}'`)); }
  await clique("[data-ref='']"); for (const q of ["celular", "computador"]) { await clique(`[data-nivel=${q}]`, 1800); v("modelo " + q, await J(`laboratorio.modelo.nivel==='${q}'`)); }
  v("sem rolagem lateral", await J("document.documentElement.scrollWidth<=innerWidth")); v("assinatura", await J("document.querySelector('footer').textContent.includes('S. Tarif')")); v("pt-BR", await J("document.documentElement.lang==='pt-BR'"));
  console.log(slug, `${w}x${h}`, `ok ${ok.length}`, "falhas:", mal.join(", ") || "nenhuma", "erros:", erros.join(" | ") || "nenhum"); await b.close();
}
