// @ts-check
// Configuração centralizada: carrega config, regras e perfis; resolve caminhos e módulos opcionais.
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { delimiter, dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const TOOL_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

/** @param {string} file */
export function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (err) {
    throw new Error(`Falha ao ler JSON ${file}: ${/** @type {Error} */ (err).message}`);
  }
}

/**
 * Carrega a configuração (arquivo explícito > REA_VALIDATOR_CONFIG > padrão).
 * @param {string} [explicitPath]
 */
export function loadConfig(explicitPath) {
  const file = explicitPath || process.env.REA_VALIDATOR_CONFIG || join(TOOL_ROOT, 'config', 'validator.config.json');
  const cfg = readJson(file);
  cfg.workspaceRoot = process.env.REA_WORKSPACE_ROOT || cfg.workspaceRoot || resolve(TOOL_ROOT, '..', '..');
  cfg.rules = {
    textures: readJson(join(TOOL_ROOT, 'rules', 'texture-rules.json')),
    geometry: readJson(join(TOOL_ROOT, 'rules', 'geometry-rules.json')),
    extensions: readJson(join(TOOL_ROOT, 'rules', 'extensions.json')),
  };
  cfg.budgets = readJson(join(TOOL_ROOT, 'profiles', 'budgets.json'));
  cfg.materialProfiles = readJson(join(TOOL_ROOT, 'profiles', 'materials.json'));
  cfg.configFile = file;
  return cfg;
}

/** Resolve caminho relativo ao workspace (aceita absolutos e espaços). @param {any} cfg @param {string} p */
export function wsPath(cfg, p) {
  return isAbsolute(p) ? p : join(cfg.workspaceRoot, p);
}

/** Pastas de módulos globais do npm nesta máquina. */
function globalRoots() {
  const prefix = process.env.NPM_CONFIG_PREFIX;
  const roots = [process.env.REA_NODE_GLOBAL, prefix && join(prefix, 'node_modules'), process.env.APPDATA && join(process.env.APPDATA, 'npm', 'node_modules'), join(dirname(process.execPath), 'node_modules'), resolve(dirname(process.execPath), '..', 'lib', 'node_modules')];
  for (const dir of (process.env.PATH || '').split(delimiter)) if (/node|npm/i.test(dir)) roots.push(join(dir, 'node_modules'));
  return roots.filter(Boolean);
}

/** Expande "global:pacote" e caminhos relativos ao workspace. @param {any} cfg @param {string} c @returns {string[]} */
function expandCandidate(cfg, c) {
  if (!c.startsWith('global:')) return [wsPath(cfg, c)];
  return globalRoots().map((root) => join(/** @type {string} */ (root), c.slice(7)));
}

/** @type {Map<string, any>} */
const moduleCache = new Map();

/**
 * Carrega módulo opcional (sharp, gltf-validator) já instalado fora do workspace.
 * Retorna null quando indisponível: a verificação dependente vira NOT_VERIFIED.
 * @param {any} cfg @param {'sharp'|'gltfValidator'} name
 */
export function optionalModule(cfg, name) {
  const envKey = name === 'sharp' ? 'REA_SHARP_PATH' : 'REA_GLTF_VALIDATOR_PATH';
  const candidates = [process.env[envKey], ...((cfg.optionalModules || {})[name] || []).flatMap((/** @type {string} */ c) => expandCandidate(cfg, c))].filter(Boolean);
  if (process.env.REA_DISABLE_OPTIONAL === '1' || process.env.REA_DISABLE_OPTIONAL === name) candidates.length = 0;
  const cacheKey = `${name}|${candidates.join('|')}`;
  if (moduleCache.has(cacheKey)) return moduleCache.get(cacheKey);
  let mod = null;
  for (const c of candidates) {
    if (!existsSync(/** @type {string} */ (c))) continue;
    try { mod = require(/** @type {string} */ (c)); break; } catch { mod = null; }
  }
  moduleCache.set(cacheKey, mod);
  return mod;
}

/** Perfil de orçamento por nome (case-insensitive). @param {any} cfg @param {string} name */
export function budgetProfile(cfg, name) {
  const key = String(name || 'DEVELOPMENT').toUpperCase();
  const prof = cfg.budgets.profiles[key];
  if (!prof) throw new Error(`Perfil desconhecido: ${name}. Disponíveis: ${Object.keys(cfg.budgets.profiles).join(', ')}`);
  return { name: key, ...prof };
}
