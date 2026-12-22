// Regressão da gaveta de controles (ERR-0071): altura, toque, rolagem, rodapé, título e produto visível.
// Uso: node mobile.mjs [LxA ...]   (servidor em REG_URL)
import fs from "node:fs";
import { launch, open, clickText, sleep, OUT } from "./lib.mjs";
import { MEASURE_SRC, M } from "./measure.mjs";

const list = (process.argv.slice(2).length ? process.argv.slice(2) : ["390x844", "360x800", "768x1024", "844x390"]).map((s) => s.split("x").map(Number));
const fails = [];
const R = {};
const check = (tag, name, ok, detail) => { if (!ok) fails.push({ tag, name, detail }); };
const browser = await launch();
for (const [w, h] of list) {
  const tag = `${w}x${h}`;
  const touch = w < 1024;
  const { page, ctx, errors } = await open(browser, { width: w, height: h, mobile: w < 640 || h < 480 });
  await page.evaluate(MEASURE_SRC); await sleep(3000);
  const r = (R[tag] = {});
  r.closed = await M(page, "frame");
  await page.screenshot({ path: `${OUT}/capturas/gaveta-${tag}-recolhida.png` });
  await clickText(page, "Abrir Controles 3D"); await sleep(2800);
  r.open = await M(page, "frame");
  r.drawer = await page.evaluate(() => {
    const p = document.querySelector('[aria-label="Controles do Laboratório 3D"]');
    const pr = p.getBoundingClientRect();
    const btns = [...p.querySelectorAll("button, select")].map((x) => x.getBoundingClientRect());
    const foot = document.querySelector("footer").getBoundingClientRect();
    return {
      layout: p.dataset.layout, top: Math.round(pr.top), bottom: Math.round(pr.bottom), h: Math.round(pr.height), vh: innerHeight,
      ratio: +(pr.height / innerHeight).toFixed(3), scrollable: p.scrollHeight > p.clientHeight, controls: btns.length,
      below44: btns.filter((x) => x.height < 43.5 || x.width < 43.5).length, footerTop: Math.round(foot.top),
      overlapsFooter: pr.bottom > foot.top + 0.5,
    };
  });
  await page.screenshot({ path: `${OUT}/capturas/gaveta-${tag}-aberta.png` });
  // Rolagem interna por toque não gira o produto.
  const camBefore = (await M(page, "frame")).cam.join(",");
  if (touch) {
    const box = await page.locator('[aria-label="Controles do Laboratório 3D"]').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.7);
    await page.mouse.wheel(0, 400); await sleep(600);
  }
  r.scrollDidNotRotate = (await M(page, "frame")).cam.join(",") === camBefore;
  r.scrolledTo = await page.evaluate(() => document.querySelector('[aria-label="Controles do Laboratório 3D"]').scrollTop);
  // Demonstração com a gaveta aberta: produto acima dela.
  await clickText(page, "Reiniciar"); await sleep(3800);
  r.demoOpen = await M(page, "frame");
  await page.screenshot({ path: `${OUT}/capturas/gaveta-${tag}-demo-aberta.png` });
  await clickText(page, "Recolher"); await sleep(2600);
  r.afterClose = await M(page, "frame");
  r.errors = errors;
  const d = r.drawer;
  check(tag, "gaveta inferior", d.layout === "drawer", d.layout);
  check(tag, "altura ≤ 45%", d.ratio <= 0.455, d.ratio);
  check(tag, "toques ≥ 44 px", d.below44 === 0, d.below44);
  check(tag, "sem sobrepor o rodapé", !d.overlapsFooter, d);
  check(tag, "rolagem não gira o produto", r.scrollDidNotRotate, null);
  for (const k of ["closed", "open", "demoOpen", "afterClose"]) {
    const f = r[k];
    check(tag, `${k}: sem corte`, !f.cutTop && !f.cutBottom && !f.cutSide, f.ndc);
    check(tag, `${k}: produto fora da gaveta`, f.productUnderPanelPx === 0, f.productUnderPanelPx);
    check(tag, `${k}: tampa fora do título`, f.lidOverTitlePx === 0, f.lidOverTitlePx);
  }
  check(tag, "0 erros de console", errors.length === 0, errors.slice(0, 2));
  console.log(tag, JSON.stringify({ drawer: d, open: r.open.ndc, demo: r.demoOpen.ndc, underPanel: r.demoOpen.productUnderPanelPx }));
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${OUT}/medicoes/mobile-gaveta.json`, JSON.stringify({ fails, R }, null, 1));
console.log(fails.length ? `FALHAS (${fails.length}):\n` + fails.map((f) => `- ${f.tag} · ${f.name} · ${JSON.stringify(f.detail)}`).join("\n") : "PASS: gaveta mobile");
process.exit(fails.length ? 1 : 0);
