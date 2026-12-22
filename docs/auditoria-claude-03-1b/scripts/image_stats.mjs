// Auditoria 03.1B — estatísticas de pixels das imagens embutidas em GLB (somente leitura).
// Usa o sharp já instalado com o @gltf-transform/cli global (nenhuma instalação nova).
// Uso: node image_stats.mjs <saida.json> <arquivo.glb...>
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename } from 'node:path';

const SHARP = process.env.SHARP_PATH || 'C:/nodejs/node_modules/@gltf-transform/cli/node_modules/sharp';
const sharp = createRequire(import.meta.url)(SHARP);

const srgbToLinear = c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

function readGlb(file) {
  const b = readFileSync(file);
  const jl = b.readUInt32LE(12);
  const json = JSON.parse(b.toString('utf8', 20, 20 + jl));
  const binStart = 20 + jl + 8;
  return { json, bin: b.subarray(binStart) };
}

async function stats(data) {
  const img = sharp(data);
  const meta = await img.metadata();
  const s = await img.stats();
  const ch = s.channels.map(c => ({ mean: +c.mean.toFixed(2), stdev: +c.stdev.toFixed(2), min: c.min, max: c.max }));
  return { width: meta.width, height: meta.height, channels: meta.channels, space: meta.space, depth: meta.depth, hasAlpha: meta.hasAlpha, entropy: +s.entropy.toFixed(3), isOpaque: s.isOpaque, porCanal: ch };
}

const [out, ...files] = process.argv.slice(2);
const result = { geradoEm: new Date().toISOString(), arquivos: [] };
for (const f of files) {
  const { json, bin } = readGlb(f);
  const usage = {};
  (json.materials || []).forEach(m => {
    const p = m.pbrMetallicRoughness || {};
    [['baseColor', p.baseColorTexture], ['metallicRoughness', p.metallicRoughnessTexture], ['normal', m.normalTexture]].forEach(([k, t]) => {
      if (t) (usage[json.textures[t.index].source] ||= []).push({ material: m.name, slot: k, factor: k === 'baseColor' ? p.baseColorFactor : k === 'metallicRoughness' ? [p.metallicFactor ?? 1, p.roughnessFactor ?? 1] : t.scale });
    });
  });
  const imgs = [];
  for (const [i, im] of (json.images || []).entries()) {
    if (im.bufferView === undefined) continue;
    const bv = json.bufferViews[im.bufferView];
    const data = bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
    const st = await stats(data);
    const rec = { index: i, name: im.name, usos: usage[i] || [], ...st };
    if ((usage[i] || []).some(u => u.slot === 'baseColor')) {
      rec.baseColorMedioLinear = st.porCanal.slice(0, 3).map(c => +srgbToLinear(c.mean / 255).toFixed(4));
      rec.baseColorMedioHex = '#' + st.porCanal.slice(0, 3).map(c => Math.round(c.mean).toString(16).padStart(2, '0')).join('');
    }
    if ((usage[i] || []).some(u => u.slot === 'metallicRoughness')) {
      rec.roughnessMedio_G = +(st.porCanal[1].mean / 255).toFixed(3);
      rec.metallicMedio_B = +(st.porCanal[2].mean / 255).toFixed(3);
    }
    imgs.push(rec);
  }
  result.arquivos.push({ arquivo: basename(f), imagens: imgs });
  for (const r of imgs) {
    const extra = r.baseColorMedioHex ? ` baseColor≈${r.baseColorMedioHex}` : r.roughnessMedio_G !== undefined ? ` R(G)=${r.roughnessMedio_G} M(B)=${r.metallicMedio_B}` : '';
    console.log(`${basename(f)} | ${r.name} | ${r.width}x${r.height} ch${r.channels} | ent ${r.entropy} | ` + r.porCanal.map(c => `${c.mean}±${c.stdev}[${c.min}-${c.max}]`).join(' ') + extra);
  }
}
writeFileSync(out, JSON.stringify(result, null, 2));
