// @ts-check
// Testes 05–11 e extras de texturas (conteúdo real dos pixels; nomes de arquivo não influenciam).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run, find, issues, texturedCube } from './helpers.mjs';
import { GlbBuilder, cube, solidPng, noisyPng } from './fixtures/builder.mjs';

const black = () => solidPng(8, 8, [0, 0, 0]);
/** @param {any} r @param {string} cat */
const catIssues = (r, cat) => r.verificacoes.filter((/** @type {any} */ c) => c.category === cat && (c.status === 'FAIL' || c.status === 'WARN'));

test('05 normal map completamente preto é falha crítica (P0)', async () => {
  const r = await run(texturedCube({ normal: black() }));
  const f = find(r, 'NORMAL_MAP_INVALID', 'FAIL');
  assert.equal(f[0]?.severity, 'P0');
  assert.equal(r.veredito.codigo, 'REPROVADO');
});

test('05b detecção não depende do nome: imagem preta chamada "normal_ok.png" continua reprovada', async () => {
  const b = new GlbBuilder();
  const t = b.texture(black(), 'normal_ok_final.png');
  b.mesh({ ...cube(), material: b.material({ name: 'M', normalTexture: { index: t } }) });
  const r = await run(b.build());
  assert.equal(find(r, 'NORMAL_MAP_INVALID', 'FAIL').length, 1);
});

test('06 normal map plano válido (128,128,255) passa', async () => {
  const r = await run(texturedCube());
  assert.equal(find(r, 'NORMAL_MAP_INVALID').length, 0);
  assert.ok(find(r, 'NORMAL_MAP_VALID', 'PASS').length >= 1);
  assert.deepEqual(catIssues(r, 'texturas'), []);
});

test('06b normal map com relevo real (ruído) e vetores válidos passa', async () => {
  const r = await run(texturedCube({ normal: noisyPng(32, 32, [128, 128, 240], 20) }));
  assert.equal(find(r, 'NORMAL_MAP_INVALID').length, 0, issues(r).join(','));
});

test('07 roughness zero (canal G preto) gera alerta P1 mesmo sem manifesto', async () => {
  const r = await run(texturedCube({ mr: solidPng(8, 8, [0, 0, 255]) }));
  assert.equal(find(r, 'MR_ROUGHNESS_ZERO', 'WARN')[0]?.severity, 'P1');
});

test('08 metallic zero uniforme em dielétrico é válido (sem falso positivo)', async () => {
  const r = await run(texturedCube({ mr: solidPng(8, 8, [0, 200, 0]), factors: { metallicFactor: 1, roughnessFactor: 1 } }));
  assert.deepEqual(catIssues(r, 'texturas'), []);
  assert.ok(find(r, 'MR_METALLIC_UNIFORM', 'PASS').length >= 1);
});

test('09 base color uniforme intencional passa', async () => {
  const r = await run(texturedCube({ base: solidPng(8, 8, [200, 30, 30, 255]) }));
  assert.equal(find(r, 'BASECOLOR_BLACK').length, 0);
  assert.deepEqual(catIssues(r, 'texturas'), []);
});

test('10 imagens com pixels idênticos são apontadas como duplicadas', async () => {
  const b = new GlbBuilder();
  const n = noisyPng(16, 16, [120, 120, 120], 40);
  const t1 = b.texture(n, 'a.png'); const t2 = b.texture(Buffer.from(n), 'b.png');
  b.mesh({ ...cube(), material: b.material({ name: 'A', pbrMetallicRoughness: { baseColorTexture: { index: t1 } } }) });
  b.mesh({ ...cube(), material: b.material({ name: 'B', pbrMetallicRoughness: { baseColorTexture: { index: t2 } } }), name: 'Two' });
  const r = await run(b.build());
  assert.equal(find(r, 'TEXTURE_DUPLICATE', 'WARN').length, 1);
});

test('11 textura ausente (URI externa inexistente) é falha', async () => {
  const b = new GlbBuilder();
  b.json.images = [{ uri: 'nao-existe.png' }]; b.json.textures = [{ source: 0 }];
  b.mesh({ ...cube(), material: b.material({ name: 'M', pbrMetallicRoughness: { baseColorTexture: { index: 0 } } }) });
  const r = await run(b.build(), { khronos: false });
  const f = r.verificacoes.filter((/** @type {any} */ c) => c.category === 'texturas' && c.status === 'FAIL');
  assert.ok(f.length >= 1, issues(r).join(','));
});

test('extra: mesma imagem usada como cor e como normal map é conflito de papel (P0)', async () => {
  const b = new GlbBuilder();
  const t = b.texture(noisyPng(16, 16, [150, 90, 60], 30), 'x.png');
  b.mesh({ ...cube(), material: b.material({ name: 'M', pbrMetallicRoughness: { baseColorTexture: { index: t } }, normalTexture: { index: t } }) });
  const r = await run(b.build());
  assert.equal(find(r, 'TEXTURE_ROLE_CONFLICT', 'FAIL')[0]?.severity, 'P0');
});

test('extra: PNG corrompido é detectado', async () => {
  const png = noisyPng(16, 16, [100, 100, 100], 30);
  png.fill(0x55, 40, 80);
  const r = await run(texturedCube({ base: png }));
  assert.ok(find(r, 'TEXTURE_CORRUPT', 'FAIL').length + find(r, 'TEXTURE_DECODE', 'NOT_VERIFIED').length >= 1, issues(r).join(','));
});

test('extra: oclusão totalmente preta gera alerta; oclusão branca passa', async () => {
  const bad = await run(texturedCube({ occ: solidPng(8, 8, [0, 0, 0]) }));
  assert.ok(catIssues(bad, 'texturas').some((/** @type {any} */ c) => (c.id.startsWith('OCCLUSION') || c.id.startsWith('AO_'))), issues(bad).join(','));
  const ok = await run(texturedCube({ occ: solidPng(8, 8, [255, 255, 255]) }));
  assert.deepEqual(catIssues(ok, 'texturas'), []);
});

test('extra: canal alfa desnecessário (todo 255) é apenas informativo/ressalva, nunca falha', async () => {
  const r = await run(texturedCube({ base: solidPng(8, 8, [90, 90, 90, 255]) }));
  assert.equal(r.verificacoes.filter((/** @type {any} */ c) => c.id.startsWith('ALPHA') && c.status === 'FAIL').length, 0);
});

test('extra: KTX2 sem decodificador local fica NOT_VERIFIED (nunca PASS)', async () => {
  const b = new GlbBuilder();
  const ktx = Buffer.concat([Buffer.from([0xab, 0x4b, 0x54, 0x58, 0x20, 0x32, 0x30, 0xbb, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(80)]);
  const t = b.texture(ktx, 'k.ktx2', 'image/ktx2');
  b.mesh({ ...cube(), material: b.material({ name: 'M', pbrMetallicRoughness: { baseColorTexture: { index: t } } }) });
  const r = await run(b.build(), { khronos: false });
  assert.ok(r.verificacoes.some((/** @type {any} */ c) => c.category === 'texturas' && c.status === 'NOT_VERIFIED'), issues(r).join(','));
  assert.equal(r.verificacoes.filter((/** @type {any} */ c) => c.id.startsWith('BASECOLOR') && c.status === 'PASS').length, 0);
});
