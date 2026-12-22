// @ts-check
// Saídas tabulares e consolidadas: JSON consolidado, resumo CSV por asset e matriz CSV de verificações.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

/** @param {string} file @param {string} content */
export function writeOut(file, content) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

/** @param {unknown} v */
function cell(v) {
  const s = v === undefined || v === null ? '' : String(v);
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** @param {unknown[][]} rows */
const csv = (rows) => '﻿' + rows.map((r) => r.map(cell).join(';')).join('\r\n') + '\r\n';

/**
 * Consolidado de vários relatórios de asset.
 * @param {any[]} reports @param {{perfil:string, comando:string}} meta
 */
export function consolidate(reports, meta) {
  /** @type {Record<string, number>} */
  const vereditos = {};
  for (const r of reports) vereditos[r.veredito.rotulo] = (vereditos[r.veredito.rotulo] || 0) + 1;
  const sev = { P0: 0, P1: 0, P2: 0, P3: 0 };
  for (const r of reports) for (const k of /** @type {(keyof sev)[]} */ (Object.keys(sev))) sev[k] += r.porSeveridade[k].FAIL + r.porSeveridade[k].WARN;
  return {
    ferramenta: reports[0]?.ferramenta,
    geradoEm: new Date().toISOString(),
    perfil: meta.perfil,
    comando: meta.comando,
    totalAssets: reports.length,
    vereditos,
    achadosPorSeveridade: sev,
    aprovacaoVisual: 'Nenhum modelo é aprovado visualmente por este validador: aprovação artística é humana.',
    assets: reports,
  };
}

/** Resumo: uma linha por asset. @param {any[]} reports */
export function summaryCsv(reports) {
  const cats = ['estrutura', 'geometria', 'materiais', 'texturas', 'animacoes', 'performance', 'licenciamento', 'metadados', 'compatibilidade'];
  const rows = [['arquivo', 'sha256', 'bytes', 'perfil', 'veredito', 'bloqueio_comercial', 'P0', 'P1', 'P2', 'P3', ...cats, 'triangulos', 'memoria_texturas_mips_bytes', 'draw_calls', 'codigo_saida']];
  for (const r of reports) {
    const s = r.porSeveridade;
    rows.push([
      r.arquivo, r.sha256, r.bytes, r.perfil, r.veredito.rotulo, r.veredito.bloqueioComercial ? 'SIM' : 'NAO',
      s.P0.FAIL + s.P0.WARN, s.P1.FAIL + s.P1.WARN, s.P2.FAIL + s.P2.WARN, s.P3.FAIL + s.P3.WARN,
      ...cats.map((c) => r.categorias[c].status),
      r.performance?.triangulos ?? '', r.performance?.memoriaTexturasComMipmapsBytes ?? '', r.performance?.drawCallsMinimas ?? '', r.exitCode,
    ]);
  }
  return csv(rows);
}

/** Matriz: uma linha por verificação não aprovada (ou todas com all=true). @param {any[]} reports @param {boolean} [all] */
export function matrixCsv(reports, all = false) {
  const rows = [['arquivo', 'categoria', 'verificacao', 'estado', 'severidade', 'natureza', 'alvo', 'mensagem', 'recomendacao']];
  for (const r of reports) for (const c of r.verificacoes) {
    if (!all && c.status === 'PASS') continue;
    rows.push([r.arquivo, c.category, c.id, c.status, c.severity || '', c.nature || '', c.target || '', c.message, c.recommendation || '']);
  }
  return csv(rows);
}

/**
 * Compara dois consolidados (ou relatórios individuais) por sha256/arquivo.
 * @param {any} a @param {any} b
 */
export function compareReports(a, b) {
  const list = (/** @type {any} */ x) => (x.assets ? x.assets : [x]);
  const key = (/** @type {any} */ r) => r.arquivo;
  const ma = new Map(list(a).map((r) => [key(r), r]));
  const mb = new Map(list(b).map((r) => [key(r), r]));
  const ids = (/** @type {any} */ r) => new Set(r.verificacoes.filter((/** @type {any} */ c) => c.status === 'FAIL' || c.status === 'WARN').map((/** @type {any} */ c) => `${c.status} ${c.severity} ${c.category}/${c.id} ${c.target || ''}`));
  const rows = [];
  for (const k of new Set([...ma.keys(), ...mb.keys()])) {
    const ra = ma.get(k); const rb = mb.get(k);
    if (!ra || !rb) { rows.push({ arquivo: k, situacao: ra ? 'removido' : 'novo', vereditoA: ra?.veredito.rotulo, vereditoB: rb?.veredito.rotulo }); continue; }
    const ia = ids(ra); const ib = ids(rb);
    rows.push({
      arquivo: k, situacao: ra.sha256 === rb.sha256 ? 'mesmo arquivo' : 'arquivo alterado',
      vereditoA: ra.veredito.rotulo, vereditoB: rb.veredito.rotulo, bytesA: ra.bytes, bytesB: rb.bytes,
      resolvidos: [...ia].filter((x) => !ib.has(x)), novos: [...ib].filter((x) => !ia.has(x)),
    });
  }
  return { geradoEm: new Date().toISOString(), a: a.geradoEm, b: b.geradoEm, assets: rows };
}
