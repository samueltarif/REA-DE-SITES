// @ts-check
// Testes 01–04, 23, 24 e extras estruturais (NaN, alinhamento, JSON inválido).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run, find, issues, texturedCube } from './helpers.mjs';
import { GlbBuilder, cube } from './fixtures/builder.mjs';

test('01 GLB estruturalmente válido é aprovado sem falsos positivos', async () => {
  const r = await run(texturedCube());
  assert.deepEqual(issues(r), []);
  assert.equal(r.veredito.codigo, 'APROVADO_TECNICAMENTE');
  assert.equal(r.exitCode, 0);
  assert.equal(r.khronos?.erros ?? r.khronos?.errors ?? 0, 0);
  // Lacunas apenas informativas (convenção do normal map) não rebaixam a categoria para N/V.
  assert.equal(r.categorias.texturas.status, 'PASS');
});

test('02 cabeçalho inválido (magic) reprova com P0 e não executa as demais etapas', async () => {
  const g = texturedCube(); g.write('gLTX', 0, 'ascii');
  const r = await run(g);
  assert.equal(find(r, 'GLB_MAGIC', 'FAIL')[0]?.severity, 'P0');
  assert.equal(r.veredito.codigo, 'REPROVADO');
  assert.equal(r.exitCode, 1);
});

test('02b versão de container diferente de 2 é recusada', async () => {
  const g = texturedCube(); g.writeUInt32LE(1, 4);
  const r = await run(g);
  assert.equal(find(r, 'GLB_VERSION', 'FAIL').length, 1);
});

test('03 buffer truncado é detectado', async () => {
  const g = texturedCube();
  const r = await run(g.subarray(0, g.length - 200));
  const p0 = r.verificacoes.filter((/** @type {any} */ c) => c.status === 'FAIL' && c.severity === 'P0' && c.category === 'estrutura');
  assert.ok(p0.length >= 1, issues(r).join(','));
  assert.equal(r.veredito.codigo, 'REPROVADO');
});

test('04 índice fora do limite bloqueia análises dependentes (NOT_VERIFIED, nunca PASS)', async () => {
  const b = new GlbBuilder();
  const cb = cube();
  b.mesh({ ...cb, indices: [...cb.indices.slice(0, -3), 0, 1, 99] });
  const r = await run(b.build());
  assert.equal(find(r, 'INDEX_RANGE', 'FAIL').length, 1);
  assert.ok(find(r, 'DEPENDS_ON_STRUCTURE', 'NOT_VERIFIED').length >= 1);
  assert.equal(find(r, 'NORMALS', 'PASS').length, 0);
});

test('23 extensão obrigatória não suportada reprova (P0)', async () => {
  const b = new GlbBuilder();
  b.mesh({ ...cube() });
  b.json.extensionsUsed = ['EXT_fixture_inexistente'];
  b.json.extensionsRequired = ['EXT_fixture_inexistente'];
  const r = await run(b.build(), { khronos: false });
  assert.equal(find(r, 'EXT_REQUIRED_UNSUPPORTED', 'FAIL')[0]?.severity, 'P0');
  assert.equal(r.exitCode, 1);
});

test('23b extensão suportada (KHR_materials_emissive_strength) não gera alerta', async () => {
  const b = new GlbBuilder();
  b.mesh({ ...cube(), material: b.material({ name: 'E', extensions: { KHR_materials_emissive_strength: { emissiveStrength: 2 } } }) });
  b.json.extensionsUsed = ['KHR_materials_emissive_strength'];
  const r = await run(b.build());
  assert.equal(r.verificacoes.filter((/** @type {any} */ c) => c.id.startsWith('EXT_') && c.status !== 'PASS').length, 0, issues(r).join(','));
});

test('24 modelo sem geometria reprova', async () => {
  const b = new GlbBuilder();
  b.json.nodes.push({ name: 'Vazio' }); b.json.scenes[0].nodes.push(0);
  const r = await run(b.build());
  assert.equal(find(r, 'EMPTY_GEOMETRY', 'FAIL').length, 1, issues(r).join(','));
  assert.equal(r.veredito.codigo, 'REPROVADO');
});

test('extra: NaN em POSITION é falha estrutural', async () => {
  const b = new GlbBuilder();
  const cb = cube(); cb.positions[4] = NaN;
  b.mesh(cb);
  const r = await run(b.build(), { khronos: false });
  assert.equal(find(r, 'NAN_INF', 'FAIL').length, 1);
});

test('extra: JSON chunk inválido é P0', async () => {
  const g = texturedCube(); g.write('#', 20, 'ascii');
  const r = await run(g);
  assert.equal(find(r, 'GLB_JSON_PARSE', 'FAIL')[0]?.severity, 'P0');
});

test('extra: referência a material inexistente é detectada', async () => {
  const b = new GlbBuilder();
  b.mesh({ ...cube(), material: 7 });
  const r = await run(b.build(), { khronos: false });
  assert.equal(find(r, 'REFERENCES', 'FAIL').length, 1);
});
