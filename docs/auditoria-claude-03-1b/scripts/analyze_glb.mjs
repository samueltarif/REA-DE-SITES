// Auditoria 03.1B — analisador binário GLB somente leitura (sem dependências).
// Uso: node analyze_glb.mjs <saida.json> <arquivo1.glb> [arquivo2.glb ...]
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename } from 'node:path';

const COMP = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const NCOMP = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };

function parseGlb(buf) {
  const magic = buf.toString('ascii', 0, 4);
  if (magic !== 'glTF') throw new Error('magic inválido: ' + magic);
  const header = { magic, version: buf.readUInt32LE(4), declaredLength: buf.readUInt32LE(8) };
  const chunks = [];
  let off = 12;
  while (off < buf.length) {
    const len = buf.readUInt32LE(off);
    const type = buf.toString('ascii', off + 4, off + 8).replace(/\0/g, '');
    chunks.push({ type, length: len, start: off + 8 });
    off += 8 + len;
  }
  const jsonChunk = chunks.find(c => c.type === 'JSON');
  const binChunk = chunks.find(c => c.type === 'BIN');
  const json = JSON.parse(buf.toString('utf8', jsonChunk.start, jsonChunk.start + jsonChunk.length));
  return { header, chunks: chunks.map(({ type, length }) => ({ type, length })), json, bin: binChunk ? buf.subarray(binChunk.start, binChunk.start + binChunk.length) : null };
}

function imageInfo(data) {
  if (data[0] === 0x89 && data[1] === 0x50) {
    const colorTypes = { 0: 'Gray', 2: 'RGB', 3: 'Indexed', 4: 'GrayA', 6: 'RGBA' };
    return { format: 'png', width: data.readUInt32BE(16), height: data.readUInt32BE(20), bitDepth: data[24], colorType: colorTypes[data[25]] };
  }
  if (data[0] === 0xff && data[1] === 0xd8) {
    let i = 2;
    while (i < data.length) {
      if (data[i] !== 0xff) { i++; continue; }
      const m = data[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        return { format: 'jpeg', width: data.readUInt16BE(i + 7), height: data.readUInt16BE(i + 5), bitDepth: data[i + 4], components: data[i + 9] };
      }
      i += 2 + data.readUInt16BE(i + 2);
    }
  }
  if (data.toString('ascii', 0, 4) === 'RIFF') return { format: 'webp' };
  if (data[1] === 0x4b && data[2] === 0x54 && data[3] === 0x58) return { format: 'ktx2' };
  return { format: 'desconhecido' };
}

function mat4FromNode(n) {
  if (n.matrix) return n.matrix.slice();
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1];
  const [sx, sy, sz] = n.scale || [1, 1, 1];
  const [tx, ty, tz] = n.translation || [0, 0, 0];
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    tx, ty, tz, 1];
}
const mul = (a, b) => { const r = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let rr = 0; rr < 4; rr++) for (let k = 0; k < 4; k++) r[c * 4 + rr] += a[k * 4 + rr] * b[c * 4 + k]; return r; };
const xform = (m, p) => [0, 1, 2].map(i => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]);

function analyze(file) {
  const buf = readFileSync(file);
  const { header, chunks, json, bin } = parseGlb(buf);
  const bvs = json.bufferViews || [], accs = json.accessors || [];
  const bvRole = new Array(bvs.length).fill('nao_referenciado');
  const accUsed = new Array(accs.length).fill(false);
  const attrBytes = {};
  const markAcc = (i, role) => { if (i === undefined) return; accUsed[i] = true; const a = accs[i]; if (a.bufferView !== undefined) bvRole[a.bufferView] = role; attrBytes[role] = (attrBytes[role] || 0) + a.count * NCOMP[a.type] * COMP[a.componentType]; };

  const meshes = (json.meshes || []).map((m, mi) => {
    let tris = 0, verts = 0; const attrs = new Set(); let indexed = true; const mats = [];
    for (const p of m.primitives) {
      Object.entries(p.attributes).forEach(([k, v]) => { attrs.add(k); markAcc(v, 'geometria:' + k.replace(/_\d+$/, '')); });
      verts += accs[p.attributes.POSITION].count;
      if (p.indices !== undefined) { markAcc(p.indices, 'geometria:INDICES'); tris += accs[p.indices].count / 3; } else { indexed = false; tris += accs[p.attributes.POSITION].count / 3; }
      mats.push(p.material); if (p.mode !== undefined && p.mode !== 4) attrs.add('MODE_' + p.mode);
      (p.targets || []).forEach(t => Object.values(t).forEach(v => markAcc(v, 'morph')));
    }
    return { index: mi, name: m.name, primitives: m.primitives.length, triangles: tris, vertices: verts, attributes: [...attrs].sort(), indexed, materials: mats };
  });
  (json.animations || []).forEach(an => an.samplers.forEach(s => { markAcc(s.input, 'animacao'); markAcc(s.output, 'animacao'); }));
  (json.skins || []).forEach(s => markAcc(s.inverseBindMatrices, 'skin'));

  const hashes = {};
  const images = (json.images || []).map((im, ii) => {
    const out = { index: ii, name: im.name, mimeType: im.mimeType, uri: im.uri ? '(externo)' : undefined };
    if (im.bufferView !== undefined && bin) {
      bvRole[im.bufferView] = 'textura';
      const bv = bvs[im.bufferView];
      const data = bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
      Object.assign(out, imageInfo(data), { bytes: bv.byteLength });
      out.sha256 = createHash('sha256').update(data).digest('hex').slice(0, 16);
      (hashes[out.sha256] ||= []).push(ii);
      if (out.width) { out.vramRGBA8_MB = +(out.width * out.height * 4 / 1048576).toFixed(2); out.vramComMips_MB = +(out.vramRGBA8_MB * 4 / 3).toFixed(2); }
    }
    return out;
  });

  const texUsage = {};
  (json.materials || []).forEach((m, mi) => {
    const slots = { baseColor: m.pbrMetallicRoughness?.baseColorTexture, metallicRoughness: m.pbrMetallicRoughness?.metallicRoughnessTexture, normal: m.normalTexture, occlusion: m.occlusionTexture, emissive: m.emissiveTexture };
    Object.entries(m.extensions || {}).forEach(([e, v]) => Object.entries(v).forEach(([k, t]) => { if (t && t.index !== undefined) slots[e + '.' + k] = t; }));
    Object.entries(slots).forEach(([s, t]) => { if (t) { const src = json.textures[t.index].source; (texUsage[src] ||= []).push(`${m.name}.${s}${t.texCoord ? '[uv' + t.texCoord + ']' : ''}`); } });
  });
  images.forEach(im => { im.usadaEm = texUsage[im.index] || []; });

  const byRole = {};
  bvs.forEach((bv, i) => { const r = bvRole[i].split(':')[0]; byRole[r] = (byRole[r] || 0) + bv.byteLength; });
  const total = buf.length;
  const composicao = Object.fromEntries(Object.entries(byRole).map(([k, v]) => [k, { bytes: v, MB: +(v / 1048576).toFixed(2), pct: +(100 * v / total).toFixed(2) }]));
  const jsonLen = chunks.find(c => c.type === 'JSON').length;
  composicao.json_e_cabecalhos = { bytes: total - Object.values(byRole).reduce((a, b) => a + b, 0), pct: +(100 * (total - Object.values(byRole).reduce((a, b) => a + b, 0)) / total).toFixed(2) };

  // Bounding box mundial (aproximada pelos 8 cantos do min/max de cada POSITION)
  const nodesOut = []; let bbMin = [Infinity, Infinity, Infinity], bbMax = [-Infinity, -Infinity, -Infinity];
  const walk = (ni, parent) => {
    const n = json.nodes[ni]; const w = mul(parent, mat4FromNode(n));
    const rec = { index: ni, name: n.name, mesh: n.mesh, children: n.children?.length || 0, translation: n.translation, rotation: n.rotation, scale: n.scale, extras: n.extras ? Object.keys(n.extras) : undefined };
    if (n.mesh !== undefined) {
      let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
      for (const p of json.meshes[n.mesh].primitives) {
        const a = accs[p.attributes.POSITION];
        for (let c = 0; c < 8; c++) { const q = xform(w, [c & 1 ? a.max[0] : a.min[0], c & 2 ? a.max[1] : a.min[1], c & 4 ? a.max[2] : a.min[2]]); q.forEach((v, k) => { mn[k] = Math.min(mn[k], v); mx[k] = Math.max(mx[k], v); }); }
      }
      rec.worldBBox = { min: mn.map(v => +v.toFixed(5)), max: mx.map(v => +v.toFixed(5)), size: mx.map((v, k) => +(v - mn[k]).toFixed(5)) };
      mn.forEach((v, k) => { bbMin[k] = Math.min(bbMin[k], v); bbMax[k] = Math.max(bbMax[k], mx[k]); });
    } else rec.semMalha = true;
    nodesOut.push(rec); (n.children || []).forEach(c => walk(c, w));
  };
  const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  (json.scenes[json.scene || 0].nodes).forEach(n => walk(n, I));

  return {
    arquivo: basename(file), bytes: total, MB: +(total / 1048576).toFixed(2), modificado: statSync(file).mtime.toISOString(),
    cabecalho: header, chunks, jsonChunkBytes: jsonLen, asset: json.asset,
    extensionsUsed: json.extensionsUsed || [], extensionsRequired: json.extensionsRequired || [],
    contagens: Object.fromEntries(['scenes', 'nodes', 'meshes', 'materials', 'textures', 'images', 'samplers', 'accessors', 'bufferViews', 'buffers', 'animations', 'skins', 'cameras'].map(k => [k, (json[k] || []).length])),
    totais: { triangulos: meshes.reduce((a, m) => a + m.triangles, 0), vertices: meshes.reduce((a, m) => a + m.vertices, 0), primitivas: meshes.reduce((a, m) => a + m.primitives, 0) },
    composicao, bytesPorAtributo: attrBytes,
    texturas: { vramRGBA8_MB: +images.reduce((a, i) => a + (i.vramRGBA8_MB || 0), 0).toFixed(1), vramComMips_MB: +images.reduce((a, i) => a + (i.vramComMips_MB || 0), 0).toFixed(1), duplicadasPorHash: Object.values(hashes).filter(v => v.length > 1) },
    acessoresNaoUsados: accUsed.map((u, i) => u ? null : i).filter(v => v !== null),
    bufferViewsNaoReferenciados: bvRole.map((r, i) => r === 'nao_referenciado' ? i : null).filter(v => v !== null),
    sceneBBox: { min: bbMin.map(v => +v.toFixed(5)), max: bbMax.map(v => +v.toFixed(5)), size: bbMax.map((v, k) => +(v - bbMin[k]).toFixed(5)) },
    meshes, nodes: nodesOut, materials: json.materials || [], textures: json.textures || [], samplers: json.samplers || [], images,
  };
}

const [out, ...files] = process.argv.slice(2);
if (!out || !files.length) { console.error('uso: node analyze_glb.mjs <saida.json> <glb...>'); process.exit(1); }
const result = { geradoEm: new Date().toISOString(), ferramenta: 'analyze_glb.mjs (auditoria 03.1B, leitura binária pura)', arquivos: [] };
for (const f of files) {
  try { result.arquivos.push(analyze(f)); } catch (e) { result.arquivos.push({ arquivo: f, erro: String(e.message || e) }); }
}
writeFileSync(out, JSON.stringify(result, null, 2));
for (const a of result.arquivos) {
  if (a.erro) { console.log(a.arquivo, 'ERRO', a.erro); continue; }
  console.log(`${a.arquivo}: ${a.MB} MB | tris ${a.totais.triangulos} | verts ${a.totais.vertices} | imgs ${a.contagens.images} | ` + Object.entries(a.composicao).map(([k, v]) => `${k} ${v.pct}%`).join(' | '));
}
