// Matriz visual: 6 resoluções x 3 iluminações, variantes, qualidade e painel no celular.
import fs from "node:fs";
import { launch, open, clickText, sleep, rendererInfo, OUT } from "./lib.mjs";

const sizes = [[1920, 1080], [1440, 900], [1366, 768], [768, 1024], [390, 844], [360, 800]];
const b = await launch();
const R = {};
const ensurePanel = async (page) => {
  if (await page.getByRole("button", { name: "Abrir Controles 3D" }).count()) await clickText(page, "Abrir Controles 3D");
};
const hidePanel = async (page) => {
  if (await page.getByRole("button", { name: "Ocultar", exact: true }).count()) await clickText(page, "Ocultar");
};
for (const [w, h] of sizes) {
  const tag = `${w}x${h}`;
  const { page, ctx, errors, loadMs } = await open(b, { width: w, height: h, mobile: w < 640 });
  await sleep(3000);
  const r = (R[tag] = { loadMs, shots: [], quality: {} });
  await page.screenshot({ path: `${OUT}/capturas/vis-${tag}-padrao.png` });
  for (const light of ["Lavanda", "Porcelana", "Violeta"]) {
    await ensurePanel(page); await clickText(page, light); await sleep(2500); await hidePanel(page); await sleep(400);
    const f = `capturas/vis-${tag}-${light.toLowerCase()}-sem-painel.png`;
    await page.screenshot({ path: `${OUT}/${f}` }); r.shots.push(f);
  }
  await ensurePanel(page); await clickText(page, "Lavanda");
  for (const q of ["Econômico", "Alto", "Ultra", "Auto"]) {
    await ensurePanel(page); await clickText(page, q); await sleep(2500);
    r.quality[q] = await rendererInfo(page);
  }
  if (w < 640) {
    await ensurePanel(page); await sleep(500);
    await page.screenshot({ path: `${OUT}/capturas/vis-${tag}-painel-aberto.png` });
    r.panel = await page.evaluate(() => {
      const p = document.querySelector('[aria-label="Controles do Laboratório 3D"]');
      const pr = p ? p.getBoundingClientRect() : null;
      const btns = [...(p ? p.querySelectorAll("button") : [])].map((x) => x.getBoundingClientRect());
      const small = btns.filter((x) => x.height < 44 || x.width < 44).length;
      return { rect: pr && { top: Math.round(pr.top), bottom: Math.round(pr.bottom), h: Math.round(pr.height), w: Math.round(pr.width) },
        scrollable: p ? p.scrollHeight > p.clientHeight : null, buttons: btns.length, below44px: small,
        minH: Math.round(Math.min(...btns.map((x) => x.height))), vh: innerHeight,
        footerTop: Math.round(document.querySelector("footer").getBoundingClientRect().top) };
    });
  }
  for (const v of [/^Master Web/, /^Mobile/]) {
    await ensurePanel(page); await page.getByRole("button", { name: v }).click(); await sleep(5000); await hidePanel(page); await sleep(300);
    const f = `capturas/vis-${tag}-variante-${String(v).includes("Master") ? "master" : "mobile"}.png`;
    await page.screenshot({ path: `${OUT}/${f}` }); r.shots.push(f);
  }
  r.errors = errors;
  await ctx.close();
}
fs.writeFileSync(`${OUT}/medicoes/visual.json`, JSON.stringify(R, null, 1));
console.log(JSON.stringify(R, null, 1).slice(0, 6000));
await b.close();
