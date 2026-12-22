// @ts-check
// Comando validate: resolve entradas (arquivos, pastas, conjuntos), aplica manifestos e grava relatórios.
import { join, resolve } from 'node:path';
import { discover } from '../core/files.mjs';
import { wsPath, budgetProfile } from '../core/config.mjs';
import { loadManifestFile, loadManifestLibrary, selectManifests } from '../core/manifest.mjs';
import { aggregateExit } from '../core/classify.mjs';
import { validateAsset } from '../core/validate.mjs';
import { sha256File } from '../core/files.mjs';
import { consolidate, summaryCsv, matrixCsv, writeOut } from '../reports/tabular.mjs';
import { renderHtml } from '../reports/html.mjs';

/** @param {any} cfg @param {any} args */
function resolveInputs(cfg, args) {
  const opts = cfg.discovery;
  /** @type {string[]} */
  const files = [];
  for (const set of args.set || []) {
    const entries = cfg.assetSets[set];
    if (!entries) throw new Error(`Conjunto desconhecido: ${set}. Disponíveis: ${Object.keys(cfg.assetSets).join(', ')}`);
    for (const e of entries) files.push(...discover(wsPath(cfg, e), opts));
  }
  for (const p of args._.slice(1)) files.push(...discover(resolve(p), { ...opts, extensions: [...opts.extensions, '.gltf'] }));
  return [...new Set(files.map((f) => resolve(f)))];
}

/**
 * @param {any} cfg @param {any} args
 * @returns {Promise<number>} código de saída
 */
export async function runValidate(cfg, args) {
  const profile = budgetProfile(cfg, args.profile || 'DEVELOPMENT');
  const files = resolveInputs(cfg, args);
  if (!files.length) throw new Error('Nenhum arquivo para validar (informe caminho, pasta ou --set).');
  const library = loadManifestLibrary(cfg);
  const explicit = (args.manifest || []).map((/** @type {string} */ f) => loadManifestFile(resolve(f)));
  const reports = [];
  /** @type {Map<string, string>} */
  const seen = new Map();
  for (const file of files) {
    const hash = sha256File(file);
    const manifests = selectManifests({ path: file, sha256: hash }, library, explicit);
    const t0 = Date.now();
    const report = /** @type {any} */ (await validateAsset(file, { cfg, profile: profile.name, manifests, khronos: !args.noKhronos, strict: !!args.strict }));
    report.duracaoMs = Date.now() - t0;
    report.copiaDe = seen.get(hash) || null;
    seen.set(hash, seen.get(hash) || file);
    reports.push(report);
    if (!args.quiet) printLine(report);
  }
  const comando = `node cli/index.mjs ${process.argv.slice(2).join(' ')}`;
  const cons = consolidate(reports, { perfil: profile.name, comando });
  const outDir = args.outDir ? resolve(args.outDir) : null;
  const target = (/** @type {string|undefined} */ explicitPath, /** @type {string} */ name) => explicitPath ? resolve(explicitPath) : outDir ? join(outDir, name) : null;
  const outputs = {
    json: target(args.json, 'resultados-consolidados.json'), csv: target(args.csv, 'resumo-assets.csv'),
    matrix: target(args.matrix, 'matriz-qualidade.csv'), html: target(args.html, 'relatorio-qualidade.html'),
  };
  if (outputs.json) writeOut(outputs.json, JSON.stringify(cons, null, 2));
  if (outputs.csv) writeOut(outputs.csv, summaryCsv(reports));
  if (outputs.matrix) writeOut(outputs.matrix, matrixCsv(reports));
  if (outputs.html) writeOut(outputs.html, renderHtml(cons));
  const code = aggregateExit(reports.map((r) => r.exitCode));
  if (!args.quiet) {
    console.log(`\n${reports.length} asset(s) · perfil ${profile.name} · ${Object.entries(cons.vereditos).map(([k, v]) => `${k}: ${v}`).join(' · ')}`);
    for (const [k, v] of Object.entries(outputs)) if (v) console.log(`  ${k}: ${v}`);
    console.log(`Código de saída: ${code}`);
  }
  return code;
}

/** @param {any} r */
function printLine(r) {
  const s = r.porSeveridade;
  const counts = ['P0', 'P1', 'P2', 'P3'].map((k) => `${k}:${s[k].FAIL}F/${s[k].WARN}W`).join(' ');
  console.log(`[${r.veredito.codigo}] ${r.arquivo}  (${counts})${r.copiaDe ? '  [cópia idêntica]' : ''}`);
  for (const c of r.verificacoes) if (c.status === 'FAIL' && (c.severity === 'P0' || c.severity === 'P1')) console.log(`    ${c.severity} ${c.category}/${c.id}: ${c.message.slice(0, 160)}`);
}
