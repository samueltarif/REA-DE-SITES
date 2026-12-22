// Vazamentos: repete trocas de modelo, iluminação, qualidade, demonstração e saída/entrada da rota.
import fs from "node:fs";
import { launch, clickText, sleep, OUT, BASE } from "./lib.mjs";

const b = await launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => {
  const seen = []; const hook = new EventTarget();
  hook.addEventListener("observe", (e) => seen.push(e.detail));
  window.__THREE_DEVTOOLS__ = hook; window.__aud = { seen, frames: [] };
});
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await cdp.send("HeapProfiler.enable");
const ready = () => page.waitForFunction(() => window.__aud.seen.some((o) => o.isScene && o.getObjectByName && o.getObjectByName("Pivot_Tampa_Rosca")), null, { timeout: 60000 });
const sample = async (label) => {
  await cdp.send("HeapProfiler.collectGarbage"); await sleep(300);
  const heap = (await cdp.send("Runtime.getHeapUsage")).usedSize;
  const gl = await page.evaluate(() => {
    const rs = window.__aud.seen.filter((o) => o.info && o.domElement);
    const r = rs[rs.length - 1];
    return { renderersVistos: rs.length, geometries: r.info.memory.geometries, textures: r.info.memory.textures, programs: r.info.programs.length,
      canvases: document.querySelectorAll("canvas").length };
  });
  return { label, heapMB: +(heap / 1048576).toFixed(2), ...gl };
};
const open = async () => { if (await page.getByRole("button", { name: "Abrir Controles 3D" }).count()) await clickText(page, "Abrir Controles 3D"); };
await page.goto(BASE); await ready(); await sleep(3000); await open();
const S = [await sample("inicial")];
for (let i = 1; i <= 6; i++) {
  for (const v of [/^Master Web/, /^Mobile/, /^Desktop/]) { await page.getByRole("button", { name: v }).click(); await sleep(3500); }
  S.push(await sample(`modelos-${i}`));
  for (const l of ["Porcelana", "Violeta", "Lavanda"]) { await clickText(page, l); await sleep(1500); }
  S.push(await sample(`iluminacao-${i}`));
  for (const q of ["Econômico", "Ultra", "Alto"]) { await clickText(page, q); await sleep(1500); }
  S.push(await sample(`qualidade-${i}`));
  await clickText(page, "Reiniciar"); await sleep(7600);
  S.push(await sample(`demonstracao-${i}`));
}
for (let i = 1; i <= 5; i++) {
  await page.getByRole("link", { name: /Lab\. Produto/ }).first().click(); await sleep(4000);
  await page.getByRole("link", { name: /Lab\. S\. Tarif/ }).first().click(); await ready(); await sleep(3500); await open();
  S.push(await sample(`rota-saida-entrada-${i}`));
}
fs.writeFileSync(`${OUT}/medicoes/vazamentos.json`, JSON.stringify(S, null, 1));
console.table(S);
await b.close();
