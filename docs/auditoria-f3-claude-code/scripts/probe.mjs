// Sonda rápida: GPU, gancho three, hierarquia e caixas do produto em espaço de mundo.
import { launch, open, rendererInfo, sleep, OUT } from "./lib.mjs";
import fs from "node:fs";

const gpu = process.argv[2] !== "swiftshader";
const browser = await launch({ gpu });
const { page, errors, loadMs } = await open(browser, { width: 1440, height: 900 });
await sleep(3000);
const info = await rendererInfo(page);
const tree = await page.evaluate(() => {
  const s = window.__aud.seen;
  const scene = [...s].reverse().find((o) => o.isScene && o.getObjectByName("Pivot_Tampa_Rosca"));
  const THREE_Box = scene.getObjectByName("Pivot_Tampa_Rosca");
  const box = (o) => {
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    o.updateWorldMatrix(true, true);
    o.traverse((c) => {
      if (!c.isMesh || !c.geometry) return;
      if (!c.geometry.boundingBox) c.geometry.computeBoundingBox();
      const b = c.geometry.boundingBox;
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
        const v = { x, y, z };
        const e = c.matrixWorld.elements;
        const w = [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]];
        for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], w[i]); mx[i] = Math.max(mx[i], w[i]); }
      }
    });
    return { min: mn.map((n) => +n.toFixed(3)), max: mx.map((n) => +n.toFixed(3)) };
  };
  const out = { nodes: [], boxes: {}, meshes: 0, sharedGeo: 0, mats: new Set() };
  const geos = new Map();
  scene.traverse((o) => {
    if (o.isMesh) {
      out.meshes++;
      geos.set(o.geometry.uuid, (geos.get(o.geometry.uuid) || 0) + 1);
      out.mats.add(o.material.name);
      const a = o.geometry.attributes;
      if (!a.normal) out.nodes.push("SEM_NORMAL " + o.name);
    }
  });
  out.sharedGeo = [...geos.values()].filter((n) => n > 1).length;
  out.uniqueGeo = geos.size;
  out.mats = [...out.mats];
  const root = scene.getObjectByName("Produto_S_Tarif_Root");
  const walk = (o, d) => { if (d > 3) return; if (!o.name.startsWith("Goma_") || d < 3) out.nodes.push("  ".repeat(d) + o.name + (o.isMesh ? " [mesh]" : "") + ` pos=${o.position.toArray().map((n) => n.toFixed(3))} rot=${[o.rotation.x, o.rotation.y, o.rotation.z].map((n) => n.toFixed(2))} sc=${o.scale.x.toFixed(2)}`); o.children.slice(0, 6).forEach((c) => walk(c, d + 1)); if (o.children.length > 6) out.nodes.push("  ".repeat(d + 1) + `… +${o.children.length - 6}`); };
  walk(root.parent, 0);
  for (const n of ["Produto_S_Tarif_Root", "Pivot_Tampa_Rosca", "Pivot_Frasco_Vidro", "Pivot_Rotulo", "Grupo_Gomas_Internas", "Grupo_Frutas_Organicas", "Grupo_Agua_3D"]) {
    const o = scene.getObjectByName(n); out.boxes[n] = o ? box(o) : "AUSENTE";
  }
  const gum = []; scene.traverse((o) => o.name.startsWith("Goma_") && o.isMesh && gum.push(o));
  out.gummies = gum.length;
  out.gummyParent = gum[0] && gum[0].parent.name;
  return out;
});
console.log(JSON.stringify({ gpu, loadMs, errors, info, ...tree }, null, 1));
fs.writeFileSync(`${OUT}/medicoes/probe-${gpu ? "gpu" : "swiftshader"}.json`, JSON.stringify({ loadMs, errors, info, ...tree }, null, 1));
await browser.close();
