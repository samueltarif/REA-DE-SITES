// Exporta centros/raios das gomas e o perfil do vidro (repouso) para checar interpenetrações offline.
import fs from "node:fs";
import { launch, open, sleep, OUT } from "./lib.mjs";
import { MEASURE_SRC } from "./measure.mjs";

const b = await launch(); const R = {};
for (const v of ["desktop", "master", "mobile"]) {
  const { page, ctx } = await open(b, { width: 1440, height: 900 });
  await page.evaluate(MEASURE_SRC); await sleep(1500);
  if (v !== "desktop") { await page.getByRole("button", { name: v === "master" ? /^Master Web/ : /^Mobile/ }).click(); await sleep(6000); }
  R[v] = await page.evaluate(() => {
    const M = window.__audM, sc = M.scene(); sc.updateMatrixWorld(true);
    const prof = M.glassProfile();
    const gum = sc.getObjectByName("Grupo_Gomas_Internas").children.filter((g) => g.isMesh).map((g) => {
      if (!g.geometry.boundingSphere) g.geometry.computeBoundingSphere();
      const s = g.geometry.boundingSphere, c = s.center.clone().applyMatrix4(g.matrixWorld);
      const k = Math.max(g.scale.x, g.scale.y, g.scale.z);
      if (!g.geometry.boundingBox) g.geometry.computeBoundingBox();
      const bb = g.geometry.boundingBox; const half = [(bb.max.x - bb.min.x) / 2 * g.scale.x, (bb.max.y - bb.min.y) / 2 * g.scale.y, (bb.max.z - bb.min.z) / 2 * g.scale.z];
      return { n: g.name, c: c.toArray().map((x) => +x.toFixed(4)), r: +(s.radius * k).toFixed(4), half: half.map((x) => +x.toFixed(4)) };
    });
    return { profile: prof, gummies: gum };
  });
  await ctx.close();
}
fs.writeFileSync(`${OUT}/medicoes/geometria-gomas.json`, JSON.stringify(R));
console.log(Object.fromEntries(Object.entries(R).map(([k, x]) => [k, x.gummies.length])));
await b.close();
