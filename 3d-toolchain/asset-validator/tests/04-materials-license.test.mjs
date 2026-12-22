// @ts-check
// Testes 07 (manifesto), 17–22, 25 e extras de materiais, animação, orçamento e licença.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run, find, issues, cloneCfg } from './helpers.mjs';
import { GlbBuilder, cube } from './fixtures/builder.mjs';
import { hexToLinear } from '../core/color.mjs';
import { TOOL_ROOT } from '../core/config.mjs';
import { join } from 'node:path';

/** @param {string} hex @param {number} metal @param {number} rough @param {string} [name] */
function factorCube(hex, metal, rough, name = 'Inox') {
  const b = new GlbBuilder();
  b.mesh({ ...cube(), name: 'Corpo', material: b.material({ name, pbrMetallicRoughness: { baseColorFactor: [...hexToLinear(hex), 1], metallicFactor: metal, roughnessFactor: rough } }) });
  return b;
}
/** @param {any} materials @param {any} [extra] */
const manifest = (materials, extra = {}) => [{ file: 'teste.json', data: { materials, ...extra } }];
const inox = { profile: 'aco_inox_escovado', expectedBaseColor: '#c5cad1', roughnessRange: [0.2, 0.42] };
const licCfg = () => { const c = cloneCfg(); c.catalog = join(TOOL_ROOT, 'tests/fixtures/catalogo-teste.json'); return c; };

test('17 material PBR correto conforme manifesto e perfil físico é aprovado', async () => {
  const r = await run(factorCube('#c5cad1', 1, 0.3).build(), { manifests: manifest({ Inox: inox }) });
  const mat = r.verificacoes.filter((/** @type {any} */ c) => c.category === 'materiais' && c.status !== 'PASS');
  assert.deepEqual(mat.map((/** @type {any} */ c) => c.id), []);
  assert.equal(r.veredito.codigo, 'APROVADO_TECNICAMENTE');
});

test('07b roughness zero indevida conforme manifesto reprova', async () => {
  const r = await run(factorCube('#c5cad1', 1, 0).build(), { manifests: manifest({ Inox: inox }) });
  assert.equal(find(r, 'MATERIAL_ROUGHNESS', 'FAIL').length, 1, issues(r).join(','));
});

test('extra: cor divergente do manifesto (alavanca branca vs. vermelha esperada) reprova', async () => {
  const r = await run(factorCube('#eeeae9', 0, 0.5, 'Grip').build(), { manifests: manifest({ Grip: { profile: 'plastico', expectedBaseColor: '#8d3b3b' } }) });
  const f = find(r, 'MATERIAL_COLOR', 'FAIL');
  assert.equal(f.length, 1);
  assert.ok(f[0].evidence.deltaE76 > 15 || JSON.stringify(f[0].evidence).includes('deltaE'));
});

test('extra: sem manifesto, nenhum material é julgado pelo nome (NOT_VERIFIED)', async () => {
  const r = await run(factorCube('#ffffff', 0, 0, 'Aco_Inox').build());
  assert.equal(find(r, 'MATERIAL_INTENT', 'NOT_VERIFIED').length, 1);
  assert.equal(find(r, 'MATERIAL_ROUGHNESS', 'FAIL').length, 0);
});

test('extra: material exigido pelo manifesto e ausente no GLB é falha', async () => {
  const r = await run(factorCube('#c5cad1', 1, 0.3).build(), { manifests: manifest({ Inox: inox, Latao: { profile: 'latao' } }) });
  assert.equal(find(r, 'MATERIAL_MISSING', 'FAIL').length, 1);
});

test('18 modelo estático sem animações não é falha', async () => {
  const r = await run(factorCube('#c5cad1', 1, 0.3).build());
  assert.equal(find(r, 'ANIMATIONS', 'SKIPPED').length, 1);
  assert.equal(r.categorias.animacoes.falhas, 0);
});

test('19 animação com tempos decrescentes e quantidade de chaves errada reprova', async () => {
  const b = factorCube('#c5cad1', 1, 0.3);
  const input = b.accessor([0, 1, 0.5], 'SCALAR', 5126, true);
  const output = b.accessor([0, 0, 0, 1, 1, 1], 'VEC3');
  b.json.animations = [{ name: 'Abrir', channels: [{ sampler: 0, target: { node: 0, path: 'translation' } }], samplers: [{ input, output }] }];
  const r = await run(b.build(), { khronos: false });
  assert.equal(find(r, 'ANIMATION_INTEGRITY', 'FAIL').length, 1, issues(r).join(','));
});

test('19b animação válida passa', async () => {
  const b = factorCube('#c5cad1', 1, 0.3);
  const input = b.accessor([0, 1], 'SCALAR', 5126, true);
  const output = b.accessor([0, 0, 0, 0, 0.1, 0], 'VEC3');
  b.json.animations = [{ name: 'Abrir', channels: [{ sampler: 0, target: { node: 0, path: 'translation' } }], samplers: [{ input, output }] }];
  const r = await run(b.build());
  assert.equal(find(r, 'ANIMATION_INTEGRITY', 'PASS').length, 1, issues(r).join(','));
});

test('20 arquivo acima do orçamento: alerta no perfil WARN, falha no perfil FAIL', async () => {
  const c = cloneCfg();
  c.budgets.profiles.DEVELOPMENT.maxFileBytes = 500;
  const w = await run(factorCube('#c5cad1', 1, 0.3).build(), { cfg: c });
  assert.equal(find(w, 'BUDGET_maxFileBytes', 'WARN').length, 1, issues(w).join(','));
  c.budgets.profiles.DEVELOPMENT.overBudgetAction = 'FAIL';
  const f = await run(factorCube('#c5cad1', 1, 0.3).build(), { cfg: c });
  assert.equal(find(f, 'BUDGET_maxFileBytes', 'FAIL').length, 1);
  assert.equal(f.exitCode, 1);
});

test('20b orçamento de triângulos usa a contagem real da geometria', async () => {
  const c = cloneCfg();
  c.budgets.profiles.DEVELOPMENT.maxTriangles = 10;
  const r = await run(factorCube('#c5cad1', 1, 0.3).build(), { cfg: c });
  assert.equal(r.performance.triangulos, 12);
  assert.equal(find(r, 'BUDGET_maxTriangles', 'WARN').length, 1, issues(r).join(','));
});

test('21 licença SOMENTE_ESTUDO bloqueia uso comercial (perfil COMMERCIAL_WEB)', async () => {
  const m = manifest({ Inox: inox }, { license: { catalogIds: ['teste-somente-estudo'] } });
  const r = await run(factorCube('#c5cad1', 1, 0.3).build(), { cfg: licCfg(), profile: 'COMMERCIAL_WEB', manifests: m });
  assert.equal(find(r, 'LICENSE_COMMERCIAL', 'FAIL').length, 1);
  assert.equal(r.veredito.codigo, 'BLOQUEADO_COMERCIAL');
  assert.equal(r.exitCode, 1);
});

test('21b a mesma licença em perfil de desenvolvimento é só ressalva informativa', async () => {
  const m = manifest({ Inox: inox }, { license: { catalogIds: ['teste-somente-estudo'] } });
  const r = await run(factorCube('#c5cad1', 1, 0.3).build(), { cfg: licCfg(), manifests: m });
  assert.equal(find(r, 'LICENSE_COMMERCIAL', 'WARN').length, 1);
  assert.equal(r.veredito.codigo, 'APROVADO_COM_RESSALVAS');
});

test('22 recurso comercial autorizado passa no perfil COMMERCIAL_WEB', async () => {
  const m = manifest({ Inox: inox }, { license: { catalogIds: ['teste-comercial'] } });
  const r = await run(factorCube('#c5cad1', 1, 0.3).build(), { cfg: licCfg(), profile: 'COMMERCIAL_WEB', manifests: m });
  assert.equal(find(r, 'LICENSE_COMMERCIAL', 'PASS').length, 1);
  assert.equal(r.veredito.bloqueioComercial, false);
  assert.notEqual(r.veredito.codigo, 'BLOQUEADO_COMERCIAL');
});

test('22b asset sem catalogação é bloqueado no perfil comercial', async () => {
  const r = await run(factorCube('#c5cad1', 1, 0.3).build(), { cfg: licCfg(), profile: 'COMMERCIAL_WEB', manifests: manifest({ Inox: inox }) });
  assert.equal(find(r, 'LICENSE_UNKNOWN', 'FAIL').length, 1);
  assert.equal(r.veredito.codigo, 'BLOQUEADO_COMERCIAL');
});

test('25 manifesto de montagem incompleto reprova; componente inexistente é apontado', async () => {
  const asm = { components: [{ id: 'haste', node: 'Corpo' }, { id: 'volante', node: 'NaoExiste', axis: [0, 1, 0], explodeOffset: [0, 0.1, 0] }] };
  const r = await run(factorCube('#c5cad1', 1, 0.3).build(), { manifests: manifest({}, { assembly: asm }) });
  assert.equal(find(r, 'ASSEMBLY_MANIFEST_INCOMPLETE', 'FAIL').length, 1);
  assert.equal(find(r, 'ASSEMBLY_COMPONENT_MISSING', 'FAIL').length, 1);
});

test('25b manifesto de montagem completo passa e colisões ficam NOT_VERIFIED (nunca declaradas ausentes)', async () => {
  const asm = { components: [{ id: 'haste', node: 'Corpo', axis: [0, 1, 0], explodeOffset: [0, 0.1, 0] }] };
  const r = await run(factorCube('#c5cad1', 1, 0.3).build(), { manifests: manifest({}, { assembly: asm }) });
  assert.equal(find(r, 'ASSEMBLY_COMPONENT', 'PASS').length, 1, issues(r).join(','));
  assert.equal(find(r, 'ASSEMBLY_DYNAMICS', 'NOT_VERIFIED').length, 1);
});
