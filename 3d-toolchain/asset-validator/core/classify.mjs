// @ts-check
// Classificação: estado por categoria, contagem por severidade, veredito final e código de saída.
import { CATEGORIES, STATUS, NATURE, worstStatus, worstSeverity } from './result.mjs';

export const VERDICTS = Object.freeze({
  APROVADO: { codigo: 'APROVADO_TECNICAMENTE', rotulo: 'Aprovado tecnicamente' },
  RESSALVAS: { codigo: 'APROVADO_COM_RESSALVAS', rotulo: 'Aprovado com ressalvas' },
  REPROVADO: { codigo: 'REPROVADO', rotulo: 'Reprovado' },
  INCOMPLETO: { codigo: 'VALIDACAO_INCOMPLETA', rotulo: 'Validação incompleta' },
  BLOQUEADO: { codigo: 'BLOQUEADO_COMERCIAL', rotulo: 'Bloqueado para utilização comercial' },
});

export const EXIT = Object.freeze({ APROVADO: 0, FALHA: 1, ERRO_EXECUCAO: 2, INCOMPLETA: 3 });

/** Verificação NOT_VERIFIED que conta como validação obrigatória não executada. @param {import('./result.mjs').Check} c */
const isMissingCheck = (c) => c.status === STATUS.NOT_VERIFIED && c.nature !== NATURE.INFO;
/** NOT_VERIFIED apenas informativo. @param {import('./result.mjs').Check} c */
const isInfoGap = (c) => c.status === STATUS.NOT_VERIFIED && c.nature === NATURE.INFO;

/**
 * @param {import('./result.mjs').Check[]} checks @param {any} profile @param {{strict?: boolean}} [opts]
 */
export function classify(checks, profile, opts = {}) {
  /** @type {Record<string, any>} */
  const categorias = {};
  for (const cat of CATEGORIES) {
    const list = checks.filter((c) => c.category === cat);
    categorias[cat] = {
      // NOT_VERIFIED informativo (ex.: convenção do normal map, métricas de runtime) não mascara o estado da categoria.
      status: list.length ? worstStatus((list.some((c) => !isInfoGap(c)) ? list.filter((c) => !isInfoGap(c)) : list).map((c) => c.status)) : STATUS.SKIPPED,
      verificacoes: list.length,
      falhas: list.filter((c) => c.status === STATUS.FAIL).length,
      avisos: list.filter((c) => c.status === STATUS.WARN).length,
      naoVerificadas: list.filter(isMissingCheck).length,
      piorSeveridade: worstSeverity(list.filter((c) => c.status === STATUS.FAIL || c.status === STATUS.WARN).map((c) => c.severity)) || null,
    };
  }
  /** @type {Record<string, {FAIL:number, WARN:number}>} */
  const porSeveridade = { P0: { FAIL: 0, WARN: 0 }, P1: { FAIL: 0, WARN: 0 }, P2: { FAIL: 0, WARN: 0 }, P3: { FAIL: 0, WARN: 0 } };
  for (const c of checks) if ((c.status === 'FAIL' || c.status === 'WARN') && c.severity) porSeveridade[c.severity][c.status]++;
  const fails = checks.filter((c) => c.status === STATUS.FAIL);
  const commercialBlock = checks.some((c) => c.status === STATUS.FAIL && /** @type {any} */ (c.evidence)?.bloqueioComercial === true);
  const technicalFails = fails.filter((c) => c.category !== 'licenciamento');
  const required = new Set(profile.requiredCategories || []);
  const incomplete = checks.filter((c) => isMissingCheck(c) && (opts.strict || required.has(c.category)));
  const warns = checks.filter((c) => c.status === STATUS.WARN);
  let v = VERDICTS.APROVADO;
  if (technicalFails.length || (fails.length && !commercialBlock)) v = VERDICTS.REPROVADO;
  else if (commercialBlock) v = VERDICTS.BLOQUEADO;
  else if (incomplete.length) v = VERDICTS.INCOMPLETO;
  else if (warns.length) v = VERDICTS.RESSALVAS;
  let exitCode = /** @type {number} */ (EXIT.APROVADO);
  if (v === VERDICTS.REPROVADO || v === VERDICTS.BLOQUEADO) exitCode = EXIT.FALHA;
  else if (v === VERDICTS.INCOMPLETO) exitCode = EXIT.INCOMPLETA;
  else if (opts.strict && warns.length) exitCode = EXIT.FALHA;
  return {
    veredito: { ...v, bloqueioComercial: commercialBlock, aprovacaoVisual: 'PENDENTE — aprovação artística é humana' },
    categorias, porSeveridade, exitCode,
    obrigatoriasNaoExecutadas: incomplete.map((c) => `${c.category}/${c.id}`),
  };
}

/** Código de saída agregado de vários assets (erro > falha > incompleta > aprovado). @param {number[]} codes */
export function aggregateExit(codes) {
  if (codes.includes(EXIT.ERRO_EXECUCAO)) return EXIT.ERRO_EXECUCAO;
  if (codes.includes(EXIT.FALHA)) return EXIT.FALHA;
  if (codes.includes(EXIT.INCOMPLETA)) return EXIT.INCOMPLETA;
  return EXIT.APROVADO;
}
