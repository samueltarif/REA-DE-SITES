#!/usr/bin/env node
// @ts-check
// Ponto de entrada da CLI. Códigos: 0 aprovado | 1 falha de validação | 2 erro de execução | 3 validação obrigatória incompleta.
import { resolve } from 'node:path';
import { parseArgs, USAGE } from './args.mjs';
import { loadConfig, readJson } from '../core/config.mjs';
import { EXIT } from '../core/classify.mjs';
import { runValidate } from './validateCmd.mjs';
import { runIntegrity } from './integrity.mjs';
import { compareReports, writeOut } from '../reports/tabular.mjs';
import { catalogDivergences } from '../validators/license.mjs';
import { manifestFromBlender } from './blenderIntent.mjs';

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];
  if (!cmd || args.help) { console.log(USAGE); return cmd ? EXIT.APROVADO : EXIT.ERRO_EXECUCAO; }
  const cfg = loadConfig(args.config);
  switch (cmd) {
    case 'validate':
      return runValidate(cfg, args);
    case 'compare': {
      const [a, b] = args._.slice(1);
      if (!a || !b) throw new Error('Uso: compare <relatorioA.json> <relatorioB.json> [--out arquivo.json]');
      const result = compareReports(readJson(resolve(a)), readJson(resolve(b)));
      if (args.out) writeOut(resolve(args.out), JSON.stringify(result, null, 2));
      for (const r of result.assets) console.log(`${r.arquivo}: ${r.situacao} · ${r.vereditoA ?? '—'} → ${r.vereditoB ?? '—'}${r.resolvidos ? ` · resolvidos ${r.resolvidos.length}, novos ${r.novos.length}` : ''}`);
      return EXIT.APROVADO;
    }
    case 'integrity':
      return runIntegrity(cfg, args);
    case 'catalog-audit': {
      const rows = catalogDivergences(cfg);
      const out = { geradoEm: new Date().toISOString(), aviso: 'Somente leitura; o catálogo original não é alterado. Não constitui parecer jurídico.', total: rows.length, comDivergencias: rows.filter((r) => r.divergencias.length).length, recursos: rows };
      if (args.out) writeOut(resolve(args.out), JSON.stringify(out, null, 2));
      console.log(`Catálogo: ${out.total} recursos, ${out.comDivergencias} com divergências${args.out ? ` → ${args.out}` : ''}`);
      return EXIT.APROVADO;
    }
    case 'manifest-from-blender': {
      const [dump] = args._.slice(1);
      if (!dump || !args.out) throw new Error('Uso: manifest-from-blender <inspecao-blender.json> --out manifesto.json [--glb arquivo.glb]');
      const m = await manifestFromBlender(cfg, resolve(dump), args.glb ? resolve(args.glb) : null);
      writeOut(resolve(args.out), JSON.stringify(m, null, 2));
      console.log(`Manifesto com ${Object.keys(m.materials).length} material(is) → ${args.out}`);
      return EXIT.APROVADO;
    }
    case 'profiles': {
      for (const [k, p] of Object.entries(cfg.budgets.profiles)) console.log(`${k.padEnd(16)} ${/** @type {any} */ (p).descricao}`);
      console.log(`\nPerfis de material: ${Object.keys(cfg.materialProfiles.profiles).join(', ')}`);
      return EXIT.APROVADO;
    }
    default:
      throw new Error(`Comando desconhecido: ${cmd}\n\n${USAGE}`);
  }
}

main().then((code) => { process.exitCode = code; }, (err) => {
  console.error(`ERRO DE EXECUÇÃO: ${err?.message || err}`);
  process.exitCode = EXIT.ERRO_EXECUCAO;
});
