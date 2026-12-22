// @ts-check
// Estados, severidades, categorias e coletor de verificações (modelo de resultado único).

export const STATUS = Object.freeze({
  PASS: 'PASS', WARN: 'WARN', FAIL: 'FAIL', SKIPPED: 'SKIPPED', NOT_VERIFIED: 'NOT_VERIFIED',
});

/** P0 integridade crítica · P1 problema visual significativo · P2 desempenho · P3 refinamento */
export const SEVERITIES = Object.freeze(['P0', 'P1', 'P2', 'P3']);

export const CATEGORIES = Object.freeze([
  'estrutura', 'geometria', 'materiais', 'texturas', 'animacoes',
  'performance', 'licenciamento', 'metadados', 'compatibilidade',
]);

/** Natureza do achado: separa erro comprovado, anomalia provável e escolha válida. */
export const NATURE = Object.freeze({
  ERRO: 'ERRO_COMPROVADO', ANOMALIA: 'ANOMALIA_PROVAVEL', VALIDO: 'ESCOLHA_VALIDA', INFO: 'INFORMATIVO',
});

/**
 * @typedef {Object} Check
 * @property {string} id
 * @property {string} category
 * @property {string} status
 * @property {string} message
 * @property {string} [severity]
 * @property {string} [nature]
 * @property {string} [target]
 * @property {Record<string, unknown>} [evidence]
 * @property {string} [recommendation]
 */

/**
 * @typedef {Object} CheckExtra
 * @property {string} [severity]
 * @property {string} [nature]
 * @property {string} [target]
 * @property {Record<string, unknown>} [evidence]
 * @property {string} [recommendation]
 */

export class Collector {
  constructor() {
    /** @type {Check[]} */
    this.items = [];
  }

  /**
   * @param {string} id @param {string} category @param {string} status
   * @param {string} message @param {CheckExtra} [extra]
   */
  add(id, category, status, message, extra = {}) {
    if (!CATEGORIES.includes(category)) throw new Error(`Categoria desconhecida: ${category}`);
    if (!(/** @type {string[]} */ (Object.values(STATUS))).includes(status)) throw new Error(`Estado desconhecido: ${status}`);
    if ((status === STATUS.FAIL || status === STATUS.WARN) && !extra.severity) {
      throw new Error(`Verificação ${id} (${status}) sem severidade`);
    }
    /** @type {Check} */
    const item = { id, category, status, message };
    for (const [k, v] of Object.entries(extra)) if (v !== undefined) /** @type {any} */ (item)[k] = v;
    this.items.push(item);
    return item;
  }

  /** @param {string} id @param {string} cat @param {string} msg @param {CheckExtra} [x] */
  pass(id, cat, msg, x) { return this.add(id, cat, STATUS.PASS, msg, x); }
  /** @param {string} id @param {string} cat @param {string} sev @param {string} msg @param {CheckExtra} [x] */
  warn(id, cat, sev, msg, x = {}) { return this.add(id, cat, STATUS.WARN, msg, { ...x, severity: sev }); }
  /** @param {string} id @param {string} cat @param {string} sev @param {string} msg @param {CheckExtra} [x] */
  fail(id, cat, sev, msg, x = {}) { return this.add(id, cat, STATUS.FAIL, msg, { ...x, severity: sev }); }
  /** @param {string} id @param {string} cat @param {string} msg @param {CheckExtra} [x] */
  skip(id, cat, msg, x) { return this.add(id, cat, STATUS.SKIPPED, msg, x); }
  /** @param {string} id @param {string} cat @param {string} msg @param {CheckExtra} [x] */
  notVerified(id, cat, msg, x) { return this.add(id, cat, STATUS.NOT_VERIFIED, msg, x); }

  /** @param {Check[]} list */
  merge(list) { this.items.push(...list); return this; }
}

/** Ordem de gravidade usada para agregar estados. */
const RANK = { FAIL: 4, NOT_VERIFIED: 3, WARN: 2, PASS: 1, SKIPPED: 0 };

/** @param {string[]} statuses */
export function worstStatus(statuses) {
  let worst = /** @type {string} */ (STATUS.SKIPPED);
  for (const s of statuses) if (RANK[/** @type {keyof RANK} */ (s)] > RANK[/** @type {keyof RANK} */ (worst)]) worst = s;
  return worst;
}

/** @param {(string|undefined)[]} severities */
export function worstSeverity(severities) {
  const found = severities.filter(Boolean).sort();
  return found[0];
}
