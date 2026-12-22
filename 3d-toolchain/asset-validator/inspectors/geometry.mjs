// @ts-check
// Métricas geométricas por primitiva. A solda é posicional (ignora UV/normal): costuras UV e hard edges
// não viram bordas, enquanto rasgos reais (vértices em posições distintas) viram.
import { readAccessor, triangleIndices } from '../core/accessors.mjs';

/**
 * @param {import('../core/asset.mjs').Asset} asset @param {any} prim @param {any} rules
 */
export function primitiveMetrics(asset, prim, rules) {
  const pos = readAccessor(asset, prim.attributes.POSITION);
  const nv = pos.count; const P = pos.data;
  const lo = [Infinity, Infinity, Infinity]; const hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) { const v = P[i * 3 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
  const diag = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) || 1;
  const q = diag * rules.weldRelativeEpsilon;
  /** @type {Map<string, number>} */
  const key = new Map();
  const weld = new Uint32Array(nv);
  for (let i = 0; i < nv; i++) {
    const k = `${Math.round(P[i * 3] / q)},${Math.round(P[i * 3 + 1] / q)},${Math.round(P[i * 3 + 2] / q)}`;
    let id = key.get(k);
    if (id === undefined) { id = key.size; key.set(k, id); }
    weld[i] = id;
  }
  const unique = key.size;
  const exactDuplicates = countExactDuplicates(asset, prim, weld);
  const idx = triangleIndices(asset, prim, nv);
  const out = { vertices: nv, uniquePositions: unique, duplicationRatio: +(nv / Math.max(1, unique)).toFixed(3), exactDuplicates, exactDuplicatePct: +((100 * exactDuplicates) / Math.max(1, nv)).toFixed(2), triangles: 0, bbox: { min: lo, max: hi }, diagonal: +diag.toFixed(6) };
  if (!idx) return { ...out, mode: prim.mode, topology: null };
  const nt = Math.floor(idx.length / 3);
  const areaEps = diag * diag * rules.degenerateAreaRelative;
  let degenerate = 0;
  /** @type {Map<number, number>} */
  const edges = new Map();
  const parent = new Int32Array(unique).map((_, i) => i);
  /** @param {number} x */
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  const triIsland = new Int32Array(nt);
  for (let t = 0; t < nt; t++) {
    const a = idx[t * 3]; const b = idx[t * 3 + 1]; const cc = idx[t * 3 + 2];
    const wa = weld[a]; const wb = weld[b]; const wc = weld[cc];
    if (wa === wb || wb === wc || wa === wc || triArea(P, a, b, cc) <= areaEps) degenerate++;
    for (const [u, v] of [[wa, wb], [wb, wc], [wc, wa]]) {
      if (u === v) continue;
      const ek = u < v ? u * unique + v : v * unique + u;
      edges.set(ek, (edges.get(ek) || 0) + 1);
      const ru = find(u); const rv = find(v); if (ru !== rv) parent[ru] = rv;
    }
  }
  let boundary = 0; let nonManifold = 0;
  for (const n of edges.values()) { if (n === 1) boundary++; else if (n > 2) nonManifold++; }
  /** @type {Map<number, number>} */
  const islandTris = new Map();
  for (let t = 0; t < nt; t++) { const r = find(weld[idx[t * 3]]); triIsland[t] = r; islandTris.set(r, (islandTris.get(r) || 0) + 1); }
  const small = [...islandTris.values()].filter((n) => n <= rules.fragmentation.smallIslandMaxTriangles).length;
  return {
    ...out, mode: prim.mode ?? 4, triangles: nt,
    topology: {
      degenerateTriangles: degenerate, edges: edges.size, boundaryEdges: boundary, nonManifoldEdges: nonManifold,
      boundaryEdgeRatio: +(boundary / Math.max(1, edges.size)).toFixed(4), islands: islandTris.size,
      smallIslands: small, smallIslandPct: +((100 * small) / Math.max(1, islandTris.size)).toFixed(2),
    },
    normals: vectorStats(asset, prim.attributes.NORMAL, 3, rules.normalUnitTolerance, rules.zeroLength),
    shading: normalSplits(asset, prim.attributes.NORMAL, weld, unique, rules.shading),
    tangents: vectorStats(asset, prim.attributes.TANGENT, 4, rules.tangentUnitTolerance, rules.zeroLength),
    uv: uvStats(asset, prim.attributes.TEXCOORD_0, idx),
  };
}

/**
 * Vértices redundantes: mesma posição, normal e UV de outro vértice (duplicação sem motivo de costura/aresta dura).
 * @param {any} asset @param {any} prim @param {Uint32Array} weld
 */
function countExactDuplicates(asset, prim, weld) {
  const N = prim.attributes.NORMAL !== undefined ? readAccessor(asset, prim.attributes.NORMAL).data : null;
  const T = prim.attributes.TEXCOORD_0 !== undefined ? readAccessor(asset, prim.attributes.TEXCOORD_0).data : null;
  const seen = new Set();
  let dup = 0;
  for (let i = 0; i < weld.length; i++) {
    let k = String(weld[i]);
    if (N) k += `|${Math.round(N[i * 3] * 1e4)},${Math.round(N[i * 3 + 1] * 1e4)},${Math.round(N[i * 3 + 2] * 1e4)}`;
    if (T) k += `|${Math.round(T[i * 2] * 1e6)},${Math.round(T[i * 2 + 1] * 1e6)}`;
    if (seen.has(k)) dup++; else seen.add(k);
  }
  return dup;
}

/** @param {Float64Array} P @param {number} a @param {number} b @param {number} c */
function triArea(P, a, b, c) {
  const ux = P[b * 3] - P[a * 3]; const uy = P[b * 3 + 1] - P[a * 3 + 1]; const uz = P[b * 3 + 2] - P[a * 3 + 2];
  const vx = P[c * 3] - P[a * 3]; const vy = P[c * 3 + 1] - P[a * 3 + 1]; const vz = P[c * 3 + 2] - P[a * 3 + 2];
  return 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
}

/**
 * Normais divididas na mesma posição: ângulo alto = aresta dura intencional; ângulo raso = facetamento.
 * @param {any} asset @param {number|undefined} index @param {Uint32Array} weld @param {number} unique @param {{splitMinDeg:number, shallowMaxDeg:number}} r
 */
function normalSplits(asset, index, weld, unique, r) {
  if (index === undefined) return null;
  const N = readAccessor(asset, index).data;
  const first = new Int32Array(unique).fill(-1);
  const maxCos = new Float64Array(unique).fill(1);
  for (let i = 0; i < weld.length; i++) {
    const g = weld[i];
    if (first[g] < 0) { first[g] = i; continue; }
    const f = first[g];
    const d = N[f * 3] * N[i * 3] + N[f * 3 + 1] * N[i * 3 + 1] + N[f * 3 + 2] * N[i * 3 + 2];
    if (d < maxCos[g]) maxCos[g] = d;
  }
  const cosSplit = Math.cos((r.splitMinDeg * Math.PI) / 180);
  const cosShallow = Math.cos((r.shallowMaxDeg * Math.PI) / 180);
  let split = 0; let shallow = 0;
  for (let g = 0; g < unique; g++) {
    if (maxCos[g] < cosSplit) { split++; if (maxCos[g] >= cosShallow) shallow++; }
  }
  const pct = (/** @type {number} */ v) => +((100 * v) / Math.max(1, unique)).toFixed(2);
  return { posicoesDivididas: split, posicoesDivididasPct: pct(split), divisoesRasas: shallow, divisoesRasasPct: pct(shallow) };
}

/** @param {any} asset @param {number|undefined} index @param {number} n @param {number} tol @param {number} zero */
function vectorStats(asset, index, n, tol, zero) {
  if (index === undefined) return null;
  const { data, count } = readAccessor(asset, index);
  let nul = 0; let nonUnit = 0; let badW = 0;
  for (let i = 0; i < count; i++) {
    const x = data[i * n]; const y = data[i * n + 1]; const z = data[i * n + 2];
    const len = Math.hypot(x, y, z);
    if (len < zero) nul++;
    else if (Math.abs(len - 1) > tol) nonUnit++;
    if (n === 4 && Math.abs(Math.abs(data[i * 4 + 3]) - 1) > 1e-3) badW++;
  }
  const pct = (/** @type {number} */ v) => +((100 * v) / Math.max(1, count)).toFixed(4);
  return { count, nulos: nul, nulosPct: pct(nul), naoUnitarios: nonUnit, naoUnitariosPct: pct(nonUnit), ...(n === 4 ? { wInvalido: badW } : {}) };
}

/** @param {any} asset @param {number|undefined} index @param {Float64Array} idx */
function uvStats(asset, index, idx) {
  if (index === undefined) return null;
  const { data } = readAccessor(asset, index);
  let degenerate = 0; let umin = Infinity; let umax = -Infinity; let vmin = Infinity; let vmax = -Infinity;
  const nt = Math.floor(idx.length / 3);
  for (let t = 0; t < nt; t++) {
    const a = idx[t * 3] * 2; const b = idx[t * 3 + 1] * 2; const c = idx[t * 3 + 2] * 2;
    const area = Math.abs((data[b] - data[a]) * (data[c + 1] - data[a + 1]) - (data[c] - data[a]) * (data[b + 1] - data[a + 1]));
    if (area < 1e-12) degenerate++;
  }
  for (let i = 0; i < data.length; i += 2) { umin = Math.min(umin, data[i]); umax = Math.max(umax, data[i]); vmin = Math.min(vmin, data[i + 1]); vmax = Math.max(vmax, data[i + 1]); }
  return { degenerados: degenerate, degeneradosPct: +((100 * degenerate) / Math.max(1, nt)).toFixed(4), faixa: { u: [umin, umax], v: [vmin, vmax] } };
}
