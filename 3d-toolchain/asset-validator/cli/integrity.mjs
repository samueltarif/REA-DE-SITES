// @ts-check
// Comando de integridade: instantâneo de hashes dos originais protegidos e verificação antes × depois.
import { writeFileSync, existsSync } from 'node:fs';
import { discover, snapshot, compareSnapshots } from '../core/files.mjs';
import { readJson, wsPath } from '../core/config.mjs';

/** @param {any} cfg */
function protectedFiles(cfg) {
  const opts = { extensions: cfg.protectedExtensions, excludeDirs: cfg.discovery.excludeDirs.filter((/** @type {string} */ d) => d !== 'quarentena') };
  return cfg.protectedPaths.flatMap((/** @type {string} */ p) => (existsSync(wsPath(cfg, p)) ? discover(wsPath(cfg, p), opts) : []));
}

/**
 * integrity snapshot --out arquivo.json  |  integrity verify --against arquivo.json --out resultado.json
 * @param {any} cfg @param {{_: string[], out?: string, against?: string}} args
 * @returns {number} código de saída
 */
export function runIntegrity(cfg, args) {
  const mode = args._[1];
  if (mode === 'snapshot') {
    const files = protectedFiles(cfg);
    const data = { geradoEm: new Date().toISOString(), raiz: cfg.workspaceRoot, caminhos: cfg.protectedPaths, arquivos: snapshot(files, cfg.workspaceRoot) };
    if (args.out) writeFileSync(args.out, JSON.stringify(data, null, 2));
    console.log(`Instantâneo: ${data.arquivos.length} arquivos protegidos${args.out ? ` → ${args.out}` : ''}`);
    return 0;
  }
  if (mode === 'verify') {
    if (!args.against) throw new Error('Use --against <instantaneo.json>');
    const before = readJson(args.against);
    const after = snapshot(before.arquivos.map((/** @type {any} */ a) => wsPath(cfg, a.arquivo)), cfg.workspaceRoot);
    const cmp = compareSnapshots(before.arquivos, after);
    const extra = protectedFiles(cfg).length - before.arquivos.length;
    const result = { antesEm: before.geradoEm, depoisEm: new Date().toISOString(), ...cmp, arquivosNovosNosCaminhosProtegidos: extra };
    if (args.out) writeFileSync(args.out, JSON.stringify(result, null, 2));
    console.log(`Integridade: ${cmp.preservados}/${cmp.total} preservados; alterados: ${cmp.alterados.length}; novos: ${extra}`);
    return cmp.alterados.length ? 1 : 0;
  }
  throw new Error('Uso: integrity snapshot|verify');
}
