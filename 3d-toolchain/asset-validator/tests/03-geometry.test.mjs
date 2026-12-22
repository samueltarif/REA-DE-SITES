// @ts-check
// Testes 12–16 e extras de geometria (falsos positivos em costuras UV e arestas duras).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run, find, issues } from './helpers.mjs';
import { GlbBuilder, cube, sphere, solidPng } from './fixtures/builder.mjs';

/** @param {any} r */
const geoIssues = (r) => r.verificacoes.filter((/** @type {any} */ c) => c.category === 'geometria' && (c.status === 'FAIL' || c.status === 'WARN')).map((/** @type {any} */ c) => c.id);

/** Um GLB com uma primitiva. @param {any} g @param {any} [mat] */
function single(g, mat) {
  const b = new GlbBuilder();
  b.mesh({ ...g, material: mat ? b.material(mat(b)) : undefined, name: 'Peca' });
  return b.build();
}

/** n cubos deslocados numa única primitiva (arestas duras de 90°). @param {number} n */
function cubes(n) {
  /** @type {any} */
  const out = { positions: [], normals: [], uvs: [], indices: [] };
  for (let i = 0; i < n; i++) {
    const c = cube(0.1); const base = out.positions.length / 3;
    c.positions.forEach((v, k) => out.positions.push(k % 3 === 0 ? v + i * 0.3 : v));
    out.normals.push(...c.normals); out.uvs.push(...c.uvs); out.indices.push(...c.indices.map((x) => x + base));
  }
  return out;
}

test('12 normal geométrica nula é detectada', async () => {
  const g = cube(); for (let k = 0; k < 12; k++) g.normals[k] = 0;
  const r = await run(single(g), { khronos: false });
  assert.ok(find(r, 'NORMALS_NULL').some((/** @type {any} */ c) => c.status === 'FAIL' || c.status === 'WARN'), geoIssues(r).join(','));
});

test('13 tangente inválida (vetor nulo / w ≠ ±1) é detectada', async () => {
  const g = cube(); g.tangents = g.tangents.map((v, i) => (i < 16 ? 0 : v));
  const r = await run(single(g), { khronos: false });
  assert.ok(find(r, 'TANGENTS_INVALID').some((/** @type {any} */ c) => c.status !== 'PASS'), geoIssues(r).join(','));
});

test('14 triângulo degenerado é detectado (alerta em malha pequena)', async () => {
  const g = cube(); g.indices.push(0, 0, 1);
  const r = await run(single(g), { khronos: false });
  assert.equal(find(r, 'DEGENERATE_TRIANGLES', 'WARN').length, 1, geoIssues(r).join(','));
});

test('15 UV ausente quando o material usa textura é falha', async () => {
  const g = cube(); delete (/** @type {any} */ (g)).uvs;
  const r = await run(single(g, (b) => ({ name: 'T', pbrMetallicRoughness: { baseColorTexture: { index: b.texture(solidPng(4, 4, [99, 99, 99]), 'c') } } })), { khronos: false });
  assert.ok(find(r, 'UV_MISSING').some((/** @type {any} */ c) => c.status === 'FAIL'), geoIssues(r).join(','));
});

test('15b UV ausente sem textura não é falha (falso positivo evitado)', async () => {
  const g = cube(); delete (/** @type {any} */ (g)).uvs; delete (/** @type {any} */ (g)).tangents;
  const r = await run(single(g, () => ({ name: 'Liso', pbrMetallicRoughness: { baseColorFactor: [0.5, 0.5, 0.5, 1] } })));
  assert.equal(find(r, 'UV_MISSING', 'FAIL').length, 0, geoIssues(r).join(','));
});

test('16 separação UV e arestas duras legítimas (cubo de 24 vértices) não geram alerta', async () => {
  const r = await run(single(cube()));
  assert.deepEqual(geoIssues(r), []);
});

test('16b vários corpos com arestas de 90° (>200 vértices) não são fragmentação de shading', async () => {
  const r = await run(single(cubes(12)));
  assert.equal(find(r, 'SHADING_FRAGMENTATION').filter((/** @type {any} */ c) => c.status !== 'PASS').length, 0, geoIssues(r).join(','));
  assert.equal(find(r, 'GEOMETRY_FRAGMENTATION').filter((/** @type {any} */ c) => c.status !== 'PASS').length, 0);
});

test('extra: superfície curva facetada (normais por face em ângulos rasos) é fragmentação de shading', async () => {
  const r = await run(single(sphere(32, false)));
  assert.equal(find(r, 'SHADING_FRAGMENTATION', 'FAIL').length, 1, geoIssues(r).join(','));
});

test('extra: a mesma esfera com normais suaves passa', async () => {
  const r = await run(single(sphere(32, true)));
  assert.equal(find(r, 'SHADING_FRAGMENTATION').filter((/** @type {any} */ c) => c.status !== 'PASS').length, 0, geoIssues(r).join(','));
});

test('extra: vértices duplicados idênticos (posição+normal+UV) geram alerta de duplicação', async () => {
  const g = sphere(20, true);
  const n = g.positions.length / 3;
  g.positions.push(...g.positions); g.normals.push(...g.normals); g.uvs.push(...g.uvs);
  g.indices = [...g.indices.slice(0, g.indices.length / 2), ...g.indices.slice(g.indices.length / 2).map((x) => x + n)];
  const r = await run(single(g));
  assert.equal(find(r, 'VERTEX_DUPLICATION', 'WARN').length, 1, geoIssues(r).join(','));
});

test('extra: escala absurda (objeto de 2 km) gera alerta de escala', async () => {
  const r = await run(single(cube(2000)));
  assert.ok(find(r, 'SCENE_SCALE').some((/** @type {any} */ c) => c.status === 'WARN'), issues(r).join(','));
});
