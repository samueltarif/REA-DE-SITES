// @ts-check
// Manifestos de asset: carregamento, validação de formato e associação automática por hash/nome/caminho.
import { existsSync, readdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { readJson, wsPath } from './config.mjs';

const TOP_KEYS = new Set(['$schema', 'descricao', 'match', 'materials', 'assembly', 'budget', 'license', 'geometry', 'source', 'notas']);

/**
 * Valida o formato do manifesto (erros de formato são erros de execução, não do asset).
 * @param {any} m @param {string} file
 */
export function checkManifestShape(m, file) {
  const errors = [];
  if (!m || typeof m !== 'object' || Array.isArray(m)) errors.push('raiz deve ser objeto');
  else {
    for (const k of Object.keys(m)) if (!TOP_KEYS.has(k)) errors.push(`chave desconhecida "${k}"`);
    if (m.materials && typeof m.materials !== 'object') errors.push('materials deve ser objeto nome → especificação');
    for (const [name, spec] of Object.entries(m.materials || {})) {
      const s = /** @type {any} */ (spec);
      if (s.expectedBaseColor && !/^#[0-9a-f]{6}$/i.test(s.expectedBaseColor)) errors.push(`materials.${name}.expectedBaseColor deve ser #rrggbb`);
      for (const r of ['roughnessRange', 'metallicRange', 'transmissionRange']) if (s[r] && (!Array.isArray(s[r]) || s[r].length !== 2)) errors.push(`materials.${name}.${r} deve ser [min, max]`);
      if (s.tint && (!Array.isArray(s.tint.color) || typeof s.tint.factor !== 'number')) errors.push(`materials.${name}.tint deve ter color[3] e factor`);
    }
    if (m.assembly && !Array.isArray(m.assembly.components)) errors.push('assembly.components deve ser lista');
    if (m.budget?.targetBytes && (!Array.isArray(m.budget.targetBytes) || m.budget.targetBytes.length !== 2)) errors.push('budget.targetBytes deve ser [min, max]');
  }
  if (errors.length) throw new Error(`Manifesto inválido ${file}: ${errors.join('; ')}`);
  return m;
}

/** @param {string} file */
export function loadManifestFile(file) {
  return { file, data: checkManifestShape(readJson(file), file) };
}

/** @param {any} cfg */
export function loadManifestLibrary(cfg) {
  const dir = wsPath(cfg, cfg.manifestsDir);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => loadManifestFile(join(dir, f)));
}

/**
 * Manifestos aplicáveis ao asset: explícitos (sempre) + biblioteca por sha256, caminho ou nome de arquivo.
 * @param {{path:string|null, sha256:string}} asset @param {{file:string, data:any}[]} library @param {{file:string, data:any}[]} explicit
 */
export function selectManifests(asset, library, explicit) {
  const name = asset.path ? basename(asset.path).toLowerCase() : null;
  const full = asset.path ? resolve(asset.path).toLowerCase() : null;
  const auto = library.filter(({ data }) => {
    const m = data.match || {};
    if ((m.sha256 || []).includes(asset.sha256)) return true;
    if (full && (m.paths || []).some((/** @type {string} */ p) => full.endsWith(p.replace(/\//g, '\\').toLowerCase()) || full.endsWith(p.toLowerCase()))) return true;
    return !!name && (m.fileNames || []).map((/** @type {string} */ x) => x.toLowerCase()).includes(name) && !m.paths;
  });
  return [...auto, ...explicit];
}

/** Funde manifestos (posteriores sobrescrevem por chave de material). @param {{file:string, data:any}[]} list */
export function mergeManifests(list) {
  if (!list.length) return null;
  /** @type {any} */
  const out = { materials: {}, arquivos: list.map((x) => x.file) };
  for (const { data } of list) {
    Object.assign(out.materials, data.materials || {});
    for (const k of ['assembly', 'budget', 'license', 'geometry']) if (data[k]) out[k] = data[k];
  }
  return out;
}
