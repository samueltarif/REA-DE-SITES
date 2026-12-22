// @ts-check
// CLI ponta a ponta: códigos de saída, modo estrito, relatórios (JSON/CSV/HTML autossuficiente) e comparação.
// Fixtures são gravadas em tests/fixtures/.gerados (dentro da ferramenta); nenhum original é usado.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { TOOL_ROOT } from '../core/config.mjs';
import { texturedCube } from './helpers.mjs';
import { solidPng, noisyPng } from './fixtures/builder.mjs';
import { decodePng } from '../inspectors/pngCodec.mjs';
import { decodeImage } from '../inspectors/imageDecode.mjs';
import { cfg } from './helpers.mjs';

const DIR = join(TOOL_ROOT, 'tests/fixtures/.gerados');
const CLI = join(TOOL_ROOT, 'cli/index.mjs');
/** @param {string[]} args @param {Record<string,string>} [env] */
const cli = (args, env = {}) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', env: { ...process.env, ...env } });

before(() => {
  rmSync(DIR, { recursive: true, force: true });
  mkdirSync(DIR, { recursive: true });
  writeFileSync(join(DIR, 'ok.glb'), texturedCube());
  writeFileSync(join(DIR, 'normal-preto.glb'), texturedCube({ normal: solidPng(8, 8, [0, 0, 0]) }));
});

after(() => rmSync(DIR, { recursive: true, force: true }));

test('CLI: código 0 para GLB válido e 1 para normal map preto', () => {
  assert.equal(cli(['validate', join(DIR, 'ok.glb')]).status, 0);
  assert.equal(cli(['validate', join(DIR, 'normal-preto.glb')]).status, 1);
});

test('CLI: código 2 para erro de execução (arquivo inexistente / comando inválido)', () => {
  assert.equal(cli(['validate', join(DIR, 'nao-existe.glb')]).status, 2);
  assert.equal(cli(['comando-inexistente']).status, 2);
});

test('CLI: modo estrito com verificação obrigatória não executada retorna 3', () => {
  const r = cli(['validate', join(DIR, 'ok.glb'), '--strict'], { REA_DISABLE_OPTIONAL: 'gltfValidator' });
  assert.equal(r.status, 3, r.stdout + r.stderr);
});

test('CLI: pasta + --out-dir gera JSON, CSV e HTML autossuficiente', () => {
  const out = join(DIR, 'saida');
  const r = cli(['validate', DIR, '--out-dir', out]);
  assert.equal(r.status, 1, r.stderr);
  const json = JSON.parse(readFileSync(join(out, 'resultados-consolidados.json'), 'utf8'));
  assert.equal(json.assets.length, 2);
  assert.ok(readFileSync(join(out, 'resumo-assets.csv'), 'utf8').includes('normal-preto.glb'));
  assert.ok(existsSync(join(out, 'matriz-qualidade.csv')));
  const html = readFileSync(join(out, 'relatorio-qualidade.html'), 'utf8');
  assert.ok(html.includes('NORMAL_MAP_INVALID'));
  assert.ok(!/<(script|link|img)[^>]+(src|href)=["']https?:/i.test(html), 'HTML não pode carregar recursos externos');
  assert.ok(!/@import|url\(["']?https?:/i.test(html));
  assert.ok(/data:image\/png;base64/.test(html), 'miniatura da textura problemática embutida');
});

test('CLI: compare aponta problemas resolvidos entre dois relatórios', () => {
  const a = join(DIR, 'a.json'); const b = join(DIR, 'b.json');
  cli(['validate', join(DIR, 'normal-preto.glb'), '--json', a]);
  writeFileSync(join(DIR, 'normal-preto.glb'), texturedCube());
  cli(['validate', join(DIR, 'normal-preto.glb'), '--json', b]);
  const r = cli(['compare', a, b, '--out', join(DIR, 'cmp.json')]);
  assert.equal(r.status, 0, r.stderr);
  const cmp = JSON.parse(readFileSync(join(DIR, 'cmp.json'), 'utf8'));
  assert.ok(cmp.assets[0].resolvidos.some((/** @type {string} */ x) => x.includes('NORMAL_MAP_INVALID')), JSON.stringify(cmp.assets[0]));
});

test('decodificador PNG interno coincide com o sharp pixel a pixel', async () => {
  const png = noisyPng(37, 23, [120, 60, 200, 255], 50);
  const own = decodePng(png);
  const viaSharp = /** @type {any} */ (await decodeImage(png, cfg));
  assert.equal(own.width, 37);
  assert.equal(viaSharp.width, 37);
  assert.deepEqual(Buffer.from(own.pixels), Buffer.from(viaSharp.pixels));
});
