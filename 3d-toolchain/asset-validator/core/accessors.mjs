// @ts-check
// Leitura tipada de accessors glTF (stride, normalização, sparse) e cálculo de limites.

export const COMPONENT_SIZE = Object.freeze({ 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 });
export const TYPE_SIZE = Object.freeze({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 });

/** Divisor de normalização por componentType (inteiros normalizados). */
const NORM = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535, 5125: 4294967295 };

/** @param {any} acc */
export function elementSize(acc) {
  const cs = COMPONENT_SIZE[/** @type {keyof COMPONENT_SIZE} */ (acc.componentType)] || 0;
  const n = TYPE_SIZE[/** @type {keyof TYPE_SIZE} */ (acc.type)] || 0;
  // Matrizes de componentes de 1/2 bytes têm colunas alinhadas a 4 bytes.
  if ((acc.type === 'MAT2' && cs === 1) || (acc.type === 'MAT3' && cs <= 2)) return acc.type === 'MAT2' ? 8 : (cs === 1 ? 12 : 24);
  return cs * n;
}

/** Erro lançado quando o accessor existe mas não pode ser decodificado com segurança. */
export class AccessorError extends Error {}

/**
 * Lê um accessor como Float64Array (valores normalizados quando aplicável).
 * @param {import('./asset.mjs').Asset} asset @param {number} index
 * @returns {{data: Float64Array, count: number, n: number, acc: any}}
 */
export function readAccessor(asset, index) {
  const cache = /** @type {any} */ (asset).accessorCache ||= new Map();
  if (cache.has(index)) return cache.get(index);
  const res = decodeAccessor(asset, index);
  cache.set(index, res);
  return res;
}

/** @param {import('./asset.mjs').Asset} asset @param {number} index */
function decodeAccessor(asset, index) {
  const json = asset.json;
  const acc = json.accessors?.[index];
  if (!acc) throw new AccessorError(`accessor ${index} inexistente`);
  const n = TYPE_SIZE[/** @type {keyof TYPE_SIZE} */ (acc.type)];
  const cs = COMPONENT_SIZE[/** @type {keyof COMPONENT_SIZE} */ (acc.componentType)];
  if (!n || !cs) throw new AccessorError(`accessor ${index}: tipo/componente inválido`);
  const out = new Float64Array(acc.count * n);
  if (acc.bufferView !== undefined) fillFromView(asset, acc, index, out, n, cs);
  if (acc.sparse) applySparse(asset, acc, index, out, n);
  return { data: out, count: acc.count, n, acc };
}

/** @param {import('./asset.mjs').Asset} asset @param {any} acc @param {number} index @param {Float64Array} out @param {number} n @param {number} cs */
function fillFromView(asset, acc, index, out, n, cs) {
  const bv = asset.json.bufferViews?.[acc.bufferView];
  if (!bv) throw new AccessorError(`accessor ${index}: bufferView ${acc.bufferView} inexistente`);
  if (bv.extensions?.EXT_meshopt_compression) throw new AccessorError(`accessor ${index}: dados comprimidos com Meshopt (decodificação não implementada)`);
  const buf = asset.buffer(bv.buffer);
  if (!buf) throw new AccessorError(`accessor ${index}: buffer ${bv.buffer} indisponível`);
  const stride = bv.byteStride || elementSize(acc);
  const base = (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const last = base + stride * (acc.count - 1) + elementSize(acc);
  if (acc.count > 0 && (last > buf.length || last > (bv.byteOffset || 0) + bv.byteLength)) {
    throw new AccessorError(`accessor ${index}: leitura ultrapassa o buffer (${last} > ${Math.min(buf.length, (bv.byteOffset || 0) + bv.byteLength)})`);
  }
  const read = reader(buf, acc.componentType);
  const div = acc.normalized ? NORM[/** @type {keyof NORM} */ (acc.componentType)] : 0;
  for (let i = 0; i < acc.count; i++) {
    const o = base + i * stride;
    for (let k = 0; k < n; k++) {
      const v = read(o + k * cs);
      out[i * n + k] = div ? Math.max(v / div, -1) : v;
    }
  }
}

/** @param {import('./asset.mjs').Asset} asset @param {any} acc @param {number} index @param {Float64Array} out @param {number} n */
function applySparse(asset, acc, index, out, n) {
  const sp = acc.sparse;
  /** @param {any} part @param {number} ct @param {number} comps */
  const view = (part, ct, comps) => {
    const bv = asset.json.bufferViews?.[part.bufferView];
    const buf = bv ? asset.buffer(bv.buffer) : null;
    if (!bv || !buf) throw new AccessorError(`accessor ${index}: sparse sem dados`);
    const read = reader(buf, ct);
    const cs = COMPONENT_SIZE[/** @type {keyof COMPONENT_SIZE} */ (ct)];
    const base = (bv.byteOffset || 0) + (part.byteOffset || 0);
    if (base + sp.count * comps * cs > buf.length) throw new AccessorError(`accessor ${index}: sparse fora do buffer`);
    return (/** @type {number} */ i) => read(base + i * cs);
  };
  const idx = view(sp.indices, sp.indices.componentType, 1);
  const val = view(sp.values, acc.componentType, n);
  for (let i = 0; i < sp.count; i++) {
    const target = idx(i);
    if (target >= acc.count) throw new AccessorError(`accessor ${index}: índice sparse ${target} fora do limite`);
    for (let k = 0; k < n; k++) out[target * n + k] = val(i * n + k);
  }
}

/** @param {Buffer} buf @param {number} ct @returns {(o:number)=>number} */
function reader(buf, ct) {
  switch (ct) {
    case 5120: return (o) => buf.readInt8(o);
    case 5121: return (o) => buf[o];
    case 5122: return (o) => buf.readInt16LE(o);
    case 5123: return (o) => buf.readUInt16LE(o);
    case 5125: return (o) => buf.readUInt32LE(o);
    case 5126: return (o) => buf.readFloatLE(o);
    default: throw new AccessorError(`componentType ${ct} inválido`);
  }
}

/**
 * Índices de triângulos de uma primitiva (modo 4, 5 ou 6), ou null para pontos/linhas.
 * @param {import('./asset.mjs').Asset} asset @param {any} prim @param {number} vertexCount
 */
export function triangleIndices(asset, prim, vertexCount) {
  const mode = prim.mode ?? 4;
  if (mode < 4) return null;
  const src = prim.indices !== undefined ? readAccessor(asset, prim.indices).data : Float64Array.from({ length: vertexCount }, (_, i) => i);
  if (mode === 4) return src;
  const tris = [];
  for (let i = 2; i < src.length; i++) {
    if (mode === 5) tris.push(...(i % 2 ? [src[i - 1], src[i - 2], src[i]] : [src[i - 2], src[i - 1], src[i]]));
    else tris.push(src[0], src[i - 1], src[i]);
  }
  return Float64Array.from(tris);
}
