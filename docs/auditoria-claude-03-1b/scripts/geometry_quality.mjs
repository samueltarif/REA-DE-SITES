// Auditoria 03.1B — métricas de qualidade geométrica por primitiva GLB (somente leitura).
// Mede: soldagem de vértices, descontinuidade de normais, triângulos degenerados,
// arestas de borda/não-manifold (após soldagem), faixa UV e sinal das tangentes.
// Uso: node geometry_quality.mjs <saida.json> <arquivo.glb...>
import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';

const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

function load(file) {
  const b = readFileSync(file);
  const jl = b.readUInt32LE(12);
  const json = JSON.parse(b.toString('utf8', 20, 20 + jl));
  const bin = b.subarray(20 + jl + 8);
  const read = (ai) => {
    const a = json.accessors[ai]; const bv = json.bufferViews[a.bufferView];
    const n = NC[a.type]; const start = (bv.byteOffset || 0) + (a.byteOffset || 0);
    const size = { 5126: 4, 5125: 4, 5123: 2, 5121: 1 }[a.componentType];
    const stride = bv.byteStride || n * size; const out = new Float64Array(a.count * n);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < n; c++) {
      const o = start + i * stride + c * size;
      out[i * n + c] = a.componentType === 5126 ? bin.readFloatLE(o) : a.componentType === 5125 ? bin.readUInt32LE(o) : a.componentType === 5123 ? bin.readUInt16LE(o) : bin[o];
    }
    return out;
  };
  return { json, read };
}

function primitiveMetrics(json, read, p, eps) {
  const pos = read(p.attributes.POSITION); const nv = pos.length / 3;
  const nrm = p.attributes.NORMAL !== undefined ? read(p.attributes.NORMAL) : null;
  const uv = p.attributes.TEXCOORD_0 !== undefined ? read(p.attributes.TEXCOORD_0) : null;
  const tan = p.attributes.TANGENT !== undefined ? read(p.attributes.TANGENT) : null;
  const idx = p.indices !== undefined ? read(p.indices) : Float64Array.from({ length: nv }, (_, i) => i);
  // Soldagem por posição quantizada
  const key = i => `${Math.round(pos[i * 3] / eps)},${Math.round(pos[i * 3 + 1] / eps)},${Math.round(pos[i * 3 + 2] / eps)}`;
  const weld = new Int32Array(nv); const map = new Map(); const groups = [];
  for (let i = 0; i < nv; i++) { const k = key(i); let g = map.get(k); if (g === undefined) { g = groups.length; map.set(k, g); groups.push([]); } weld[i] = g; groups[g].push(i); }
  // Descontinuidade de normais em posições compartilhadas (arestas duras / split normals)
  let splitPos = 0; const angles = [];
  if (nrm) for (const g of groups) {
    if (g.length < 2) continue; let maxA = 0;
    for (let a = 1; a < g.length; a++) { const i = g[0], j = g[a]; const d = nrm[i * 3] * nrm[j * 3] + nrm[i * 3 + 1] * nrm[j * 3 + 1] + nrm[i * 3 + 2] * nrm[j * 3 + 2]; maxA = Math.max(maxA, Math.acos(Math.min(1, Math.max(-1, d))) * 180 / Math.PI); }
    if (maxA > 1) { splitPos++; angles.push(maxA); }
  }
  angles.sort((a, b) => a - b);
  // Triângulos degenerados e arestas
  let degenerate = 0; const edges = new Map(); const nt = idx.length / 3; let sliver = 0;
  for (let t = 0; t < nt; t++) {
    const v = [idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]];
    const P = v.map(i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]);
    const e1 = P[1].map((x, k) => x - P[0][k]), e2 = P[2].map((x, k) => x - P[0][k]);
    const cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const area2 = Math.hypot(...cr); const l = [Math.hypot(...e1), Math.hypot(...e2), Math.hypot(...P[2].map((x, k) => x - P[1][k]))];
    if (area2 < eps * eps) degenerate++;
    else if (area2 / Math.max(...l) ** 2 < 0.01) sliver++;
    const w = v.map(i => weld[i]);
    for (let k = 0; k < 3; k++) { const a = w[k], b = w[(k + 1) % 3]; if (a === b) continue; const ek = a < b ? a + '_' + b : b + '_' + a; edges.set(ek, (edges.get(ek) || 0) + 1); }
  }
  let boundary = 0, nonManifold = 0; for (const c of edges.values()) { if (c === 1) boundary++; else if (c > 2) nonManifold++; }
  const uvRange = uv ? [0, 1].map(c => { let mn = Infinity, mx = -Infinity; for (let i = c; i < uv.length; i += 2) { mn = Math.min(mn, uv[i]); mx = Math.max(mx, uv[i]); } return [+mn.toFixed(3), +mx.toFixed(3)]; }) : null;
  let tanNeg = 0; if (tan) for (let i = 3; i < tan.length; i += 4) if (tan[i] < 0) tanNeg++;
  const pct = q => angles.length ? +angles[Math.min(angles.length - 1, Math.floor(q * angles.length))].toFixed(1) : 0;
  return {
    vertices: nv, triangulos: nt, posicoesUnicas: groups.length, razaoVertPorPosicao: +(nv / groups.length).toFixed(2),
    posicoesComNormaisDivididas: splitPos, pctPosicoesDivididas: +(100 * splitPos / groups.length).toFixed(1),
    anguloSplit_p10_p50_p90: [pct(0.1), pct(0.5), pct(0.9)],
    triangulosDegenerados: degenerate, triangulosFinos: sliver, pctFinos: +(100 * sliver / nt).toFixed(1),
    arestasBordaPosSolda: boundary, arestasNaoManifoldPosSolda: nonManifold, faixaUV: uvRange,
    tangentesW_negativo: tan ? tanNeg : null,
  };
}

const [out, ...files] = process.argv.slice(2);
const EPS = +(process.env.WELD_EPS || 1e-6);
const result = { geradoEm: new Date().toISOString(), epsSolda_m: EPS, arquivos: [] };
for (const f of files) {
  const { json, read } = load(f); const meshes = [];
  for (const m of json.meshes) {
    if (m.primitives.length > 50) { meshes.push({ nome: m.name, primitivas: m.primitives.length, nota: 'malha fragmentada: métricas por primitiva omitidas' }); continue; }
    for (const [pi, p] of m.primitives.entries()) {
      const r = { nome: m.name, primitiva: pi, ...primitiveMetrics(json, read, p, EPS) }; meshes.push(r);
      console.log(`${basename(f)} | ${m.name}#${pi} | v ${r.vertices} pos ${r.posicoesUnicas} (x${r.razaoVertPorPosicao}) | split ${r.pctPosicoesDivididas}% ang ${r.anguloSplit_p10_p50_p90} | degen ${r.triangulosDegenerados} finos ${r.pctFinos}% | borda ${r.arestasBordaPosSolda} nm ${r.arestasNaoManifoldPosSolda} | uv ${JSON.stringify(r.faixaUV)}`);
    }
  }
  result.arquivos.push({ arquivo: basename(f), malhas: meshes });
}
writeFileSync(out, JSON.stringify(result, null, 2));
