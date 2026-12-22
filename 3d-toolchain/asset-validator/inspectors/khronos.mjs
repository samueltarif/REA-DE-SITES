// @ts-check
// Verificação complementar com o Khronos glTF Validator (módulo npm já instalado, carregado opcionalmente).
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve, relative, isAbsolute } from 'node:path';
import { Collector } from '../core/result.mjs';
import { optionalModule } from '../core/config.mjs';

/** Códigos de erro do Khronos que indicam integridade crítica (P0). */
const P0_CODES = new Set([
  'GLB_INVALID_MAGIC', 'GLB_INVALID_VERSION', 'GLB_LENGTH_MISMATCH', 'GLB_CHUNK_TOO_BIG', 'GLB_UNEXPECTED_END_OF_CHUNK_DATA',
  'BUFFER_GLB_CHUNK_TOO_BIG', 'BUFFER_MISSING_GLB_DATA', 'ACCESSOR_TOTAL_OFFSET_ALIGNMENT', 'BUFFER_VIEW_TOO_BIG',
  'ACCESSOR_INDEX_OOB', 'ACCESSOR_INVALID_FLOAT', 'UNRESOLVED_REFERENCE', 'INVALID_JSON', 'IO_ERROR', 'ACCESSOR_TOO_LONG',
]);

/**
 * @param {import('../core/asset.mjs').Asset} asset
 * @param {Buffer} raw bytes originais do arquivo
 * @param {any} cfg
 * @param {{enabled?: boolean}} [opts]
 */
export async function inspectKhronos(asset, raw, cfg, opts = {}) {
  const c = new Collector();
  if (opts.enabled === false) {
    c.skip('KHRONOS', 'estrutura', 'Khronos glTF Validator desativado por opção (--no-khronos).');
    return { checks: c.items, summary: null };
  }
  const validator = optionalModule(cfg, 'gltfValidator');
  if (!validator) {
    c.notVerified('KHRONOS', 'estrutura', 'Khronos glTF Validator indisponível neste ambiente.');
    return { checks: c.items, summary: null };
  }
  const baseDir = asset.path ? dirname(asset.path) : null;
  const report = await validator.validateBytes(new Uint8Array(raw), {
    maxIssues: 5000,
    uri: asset.path || 'asset.glb',
    externalResourceFunction: (/** @type {string} */ uri) => new Promise((ok, fail) => {
      if (!baseDir) return fail(new Error('sem diretório base'));
      const target = resolve(baseDir, decodeURIComponent(uri));
      const rel = relative(baseDir, target);
      if (rel.startsWith('..') || isAbsolute(rel) || !existsSync(target)) return fail(new Error('recurso externo fora do diretório do asset'));
      ok(new Uint8Array(readFileSync(target)));
    }),
  });
  /** @type {Record<string, {severity:number, count:number, message:string, pointers:string[]}>} */
  const byCode = {};
  for (const m of report.issues.messages || []) {
    const g = (byCode[m.code] ||= { severity: m.severity, count: 0, message: m.message, pointers: [] });
    g.count++;
    if (g.pointers.length < 5 && m.pointer) g.pointers.push(m.pointer);
  }
  const summary = {
    versao: validator.version(), erros: report.issues.numErrors, avisos: report.issues.numWarnings,
    infos: report.issues.numInfos, dicas: report.issues.numHints, truncado: !!report.issues.truncated, codigos: byCode,
    info: report.info ? { drawCallCount: report.info.drawCallCount, totalVertexCount: report.info.totalVertexCount, totalTriangleCount: report.info.totalTriangleCount } : null,
  };
  for (const [code, g] of Object.entries(byCode)) {
    const evidence = { codigo: code, ocorrencias: g.count, ponteiros: g.pointers };
    const msg = `Khronos ${code} ×${g.count}: ${g.message}`;
    if (g.severity === 0) c.fail(`KHRONOS_${code}`, 'estrutura', P0_CODES.has(code) ? 'P0' : 'P1', msg, { nature: 'ERRO_COMPROVADO', evidence });
    else if (g.severity === 1) c.warn(`KHRONOS_${code}`, 'estrutura', 'P3', msg, { nature: 'ANOMALIA_PROVAVEL', evidence });
  }
  if (!summary.erros && !summary.avisos) c.pass('KHRONOS', 'estrutura', `Khronos glTF Validator ${summary.versao}: 0 erros, 0 avisos (${summary.infos} infos).`);
  return { checks: c.items, summary };
}
