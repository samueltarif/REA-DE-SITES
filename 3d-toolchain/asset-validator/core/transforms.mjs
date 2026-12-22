// @ts-check
// Transformações de nodes (matrizes 4×4 coluna-maior), percurso de cena e bounding box em mundo.

/** @param {any} n @returns {number[]} */
export function localMatrix(n) {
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

/** @param {number[]} a @param {number[]} b */
export function multiply(a, b) {
  const r = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let row = 0; row < 4; row++) for (let k = 0; k < 4; k++) r[c * 4 + row] += a[k * 4 + row] * b[c * 4 + k];
  return r;
}

/** Determinante da parte 3×3 (negativo => espelhamento). @param {number[]} m */
export function det3(m) {
  return m[0] * (m[5] * m[10] - m[9] * m[6]) - m[4] * (m[1] * m[10] - m[9] * m[2]) + m[8] * (m[1] * m[6] - m[5] * m[2]);
}

/** @param {number[]} m @param {number[]} p */
export function transformPoint(m, p) {
  return [0, 1, 2].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]);
}

/**
 * Percorre a cena padrão (ou todas as raízes) entregando cada node com sua matriz de mundo.
 * @param {any} json @param {(nodeIndex:number, world:number[], depth:number)=>void} visit
 */
export function traverseScene(json, visit) {
  const nodes = json.nodes || [];
  const scene = json.scenes?.[json.scene ?? 0];
  let roots = scene?.nodes;
  if (!roots) {
    const child = new Set(nodes.flatMap((/** @type {any} */ n) => n.children || []));
    roots = nodes.map((/** @type {any} */ _, /** @type {number} */ i) => i).filter((/** @type {number} */ i) => !child.has(i));
  }
  const seen = new Set();
  /** @param {number} i @param {number[]} parent @param {number} depth */
  const walk = (i, parent, depth) => {
    if (seen.has(i) || !nodes[i]) return;
    seen.add(i);
    const world = multiply(parent, localMatrix(nodes[i]));
    visit(i, world, depth);
    for (const c of nodes[i].children || []) walk(c, world, depth + 1);
  };
  const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  for (const r of roots) walk(r, identity, 0);
}

/** Expande bbox com os 8 cantos de uma caixa local transformada. @param {number[][]} box @param {number[]} m @param {number[]} min @param {number[]} max */
export function expandBox(box, m, min, max) {
  for (let c = 0; c < 8; c++) {
    const p = transformPoint(m, [box[c & 1 ? 1 : 0][0], box[c & 2 ? 1 : 0][1], box[c & 4 ? 1 : 0][2]]);
    for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], p[k]); max[k] = Math.max(max[k], p[k]); }
  }
}
