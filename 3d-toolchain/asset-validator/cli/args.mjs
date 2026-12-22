// @ts-check
// Parser de argumentos sem dependências (--chave valor, --flag, posicionais).

const BOOLEAN_FLAGS = new Set(['strict', 'help', 'quiet', 'no-khronos', 'html-thumbs']);

/**
 * @param {string[]} argv
 * @returns {{_: string[], [k: string]: any}}
 */
export function parseArgs(argv) {
  /** @type {{_: string[], [k: string]: any}} */
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { out._.push(a); continue; }
    const eq = a.indexOf('=');
    const key = (eq > 0 ? a.slice(2, eq) : a.slice(2));
    if (eq > 0) { pushValue(out, key, a.slice(eq + 1)); continue; }
    if (BOOLEAN_FLAGS.has(key)) { out[camel(key)] = true; continue; }
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) throw new Error(`Opção --${key} exige um valor`);
    pushValue(out, key, next);
    i++;
  }
  return out;
}

/** @param {any} out @param {string} key @param {string} value */
function pushValue(out, key, value) {
  const k = camel(key);
  if (k === 'manifest' || k === 'set') out[k] = [...(out[k] || []), value];
  else out[k] = value;
}

/** @param {string} s */
function camel(s) {
  return s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

export const USAGE = `REA Asset Validator — validação técnica de GLB/glTF

Uso: node cli/index.mjs <comando> [opções]

Comandos:
  validate <arquivo|pasta>...   Valida um ou mais GLBs (pastas são varridas recursivamente)
  validate --set <nome>         Valida um conjunto da configuração (comercial, auditoria, biblioteca)
  compare <a.json> <b.json>     Compara dois relatórios JSON
  integrity snapshot|verify     Instantâneo de hashes dos originais / verificação antes x depois
  profiles                      Lista perfis de orçamento e de materiais

Opções de validate:
  --profile <NOME>      DEVELOPMENT | DESKTOP_PREMIUM | MOBILE_BALANCED | MOBILE_LOW | COMMERCIAL_WEB
  --manifest <arq>      Manifesto de materiais/montagem (repetível). Sem isso usa manifests/ por correspondência
  --out-dir <pasta>     Grava resultados-consolidados.json, resumo-assets.csv, matriz-qualidade.csv e relatorio-qualidade.html
  --json <arq> --csv <arq> --matrix <arq> --html <arq>   Saídas individuais
  --strict              WARN vira falha; verificação obrigatória não executada => código 3
  --no-khronos          Não executa o Khronos glTF Validator
  --config <arq>        Configuração alternativa

Códigos de saída: 0 aprovado | 1 falha de validação | 2 erro de execução | 3 validação obrigatória incompleta`;
