// @ts-check
// Valores dos dados: NaN/infinito, min/max declarados de POSITION, índices fora do limite, geometria vazia.
import { Collector } from '../core/result.mjs';
import { readAccessor, AccessorError } from '../core/accessors.mjs';

/** @param {import('../core/asset.mjs').Asset} asset */
export function inspectValues(asset) {
  const c = new Collector();
  const j = asset.json;
  const used = new Set();
  /** @type {string[]} */
  const unreadable = [];
  /** @type {string[]} */
  const nanHits = [];
  /** @type {string[]} */
  const minMax = [];
  /** @type {string[]} */
  const outOfRange = [];
  let triangles = 0;
  let primitives = 0;

  (j.meshes || []).forEach((/** @type {any} */ m, mi) => (m.primitives || []).forEach((/** @type {any} */ p, pi) => {
    primitives++;
    const label = `${m.name || 'mesh' + mi}#${pi}`;
    const posIdx = p.attributes?.POSITION;
    if (p.extensions?.KHR_draco_mesh_compression) { unreadable.push(`${label}: Draco`); return; }
    let vertexCount = 0;
    for (const [attr, idx] of Object.entries(p.attributes || {})) {
      used.add(idx);
      const res = safeRead(asset, /** @type {number} */ (idx), `${label}.${attr}`, unreadable);
      if (!res) continue;
      if (attr === 'POSITION') { vertexCount = res.count; checkMinMax(res, label, minMax); }
      if (res.acc.componentType === 5126 && hasNonFinite(res.data)) nanHits.push(`${label}.${attr}`);
    }
    if (posIdx === undefined) return;
    const mode = p.mode ?? 4;
    if (p.indices !== undefined) {
      used.add(p.indices);
      const idx = safeRead(asset, p.indices, `${label}.indices`, unreadable);
      if (!idx) return;
      let bad = 0; let max = -1;
      for (const v of idx.data) { if (v >= vertexCount) bad++; if (v > max) max = v; }
      if (bad) outOfRange.push(`${label}: ${bad} índice(s) ≥ ${vertexCount} (máx ${max})`);
      if (mode === 4) triangles += Math.floor(idx.count / 3);
      else if (mode === 5 || mode === 6) triangles += Math.max(0, idx.count - 2);
    } else if (mode === 4) triangles += Math.floor(vertexCount / 3);
    else if (mode >= 5) triangles += Math.max(0, vertexCount - 2);
  }));

  (j.animations || []).forEach((/** @type {any} */ a, ai) => (a.samplers || []).forEach((/** @type {any} */ s, si) => {
    for (const idx of [s.input, s.output]) {
      if (used.has(idx)) continue;
      used.add(idx);
      const res = safeRead(asset, idx, `animations[${ai}].samplers[${si}]`, unreadable);
      if (res && res.acc.componentType === 5126 && hasNonFinite(res.data)) nanHits.push(`animations[${ai}].samplers[${si}]`);
    }
  }));

  if (nanHits.length) c.fail('NAN_INF', 'estrutura', 'P0', `Valores NaN/infinitos em ${nanHits.length} accessor(s).`, { nature: 'ERRO_COMPROVADO', evidence: { exemplos: nanHits.slice(0, 10) } });
  else c.pass('NAN_INF', 'estrutura', 'Nenhum NaN ou infinito nos accessors de malha e animação lidos.');
  if (outOfRange.length) c.fail('INDEX_RANGE', 'estrutura', 'P0', `Índices fora do limite de vértices em ${outOfRange.length} primitiva(s).`, { nature: 'ERRO_COMPROVADO', evidence: { exemplos: outOfRange.slice(0, 10) } });
  else if (primitives) c.pass('INDEX_RANGE', 'estrutura', 'Todos os índices dentro do número de vértices.');
  if (minMax.length) c.warn('POSITION_MINMAX', 'estrutura', 'P2', `min/max de POSITION ausentes ou divergentes em ${minMax.length} primitiva(s).`, { nature: 'ERRO_COMPROVADO', evidence: { exemplos: minMax.slice(0, 10) } });
  else if (primitives) c.pass('POSITION_MINMAX', 'estrutura', 'min/max de POSITION coerentes com os dados.');
  if (unreadable.length) c.notVerified('UNREADABLE_DATA', 'estrutura', `${unreadable.length} accessor(s) não puderam ser lidos.`, { evidence: { exemplos: unreadable.slice(0, 10) } });
  if (!primitives || triangles === 0) {
    c.fail('EMPTY_GEOMETRY', 'geometria', 'P0', primitives ? `${primitives} primitiva(s), mas nenhum triângulo.` : 'Modelo sem geometria (nenhuma primitiva).', { nature: 'ERRO_COMPROVADO' });
  } else c.pass('EMPTY_GEOMETRY', 'geometria', `${primitives} primitiva(s), ${triangles} triângulo(s).`);
  return { checks: c.items, triangles, primitives };
}

/** @param {any} asset @param {number} idx @param {string} label @param {string[]} unreadable */
function safeRead(asset, idx, label, unreadable) {
  try { return readAccessor(asset, idx); }
  catch (e) { if (e instanceof AccessorError) { unreadable.push(`${label}: ${e.message}`); return null; } throw e; }
}

/** @param {Float64Array} d */
function hasNonFinite(d) {
  for (let i = 0; i < d.length; i++) if (!Number.isFinite(d[i])) return true;
  return false;
}

/** @param {{data: Float64Array, count: number, acc: any}} res @param {string} label @param {string[]} out */
function checkMinMax(res, label, out) {
  const { min, max } = res.acc;
  if (!min || !max) { out.push(`${label}: min/max ausentes (obrigatórios para POSITION)`); return; }
  const lo = [Infinity, Infinity, Infinity]; const hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < res.count; i++) for (let k = 0; k < 3; k++) { const v = res.data[i * 3 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
  const tol = (/** @type {number} */ v) => Math.max(1e-5, Math.abs(v) * 1e-5);
  for (let k = 0; k < 3; k++) {
    if (Math.abs(lo[k] - min[k]) > tol(min[k]) || Math.abs(hi[k] - max[k]) > tol(max[k])) { out.push(`${label}: declarado [${min}]–[${max}] vs real [${lo.map((v) => +v.toFixed(6))}]–[${hi.map((v) => +v.toFixed(6))}]`); return; }
  }
}
