// @ts-check
// Utilidades comuns aos testes: configuração isolada, execução e consulta de verificações.
import { loadConfig } from '../core/config.mjs';
import { validateAsset } from '../core/validate.mjs';
import { GlbBuilder, cube, solidPng } from './fixtures/builder.mjs';

export const cfg = loadConfig();

/** Cópia profunda da configuração para testes que alteram perfis/limites. */
export function cloneCfg() { return structuredClone(cfg); }

/** @param {Buffer} glb @param {any} [opts] */
export function run(glb, opts = {}) {
  return validateAsset(glb, { cfg: opts.cfg || cfg, name: opts.name || 'fixture.glb', khronos: opts.khronos, profile: opts.profile, manifests: opts.manifests, strict: opts.strict });
}

/** Verificações com determinado id (e status opcional). @param {any} r @param {string} id @param {string} [status] */
export function find(r, id, status) {
  return r.verificacoes.filter((/** @type {any} */ c) => c.id === id && (!status || c.status === status));
}

/** Ids de FAIL/WARN, para mensagens de diagnóstico. @param {any} r */
export function issues(r) {
  return r.verificacoes.filter((/** @type {any} */ c) => c.status === 'FAIL' || c.status === 'WARN').map((/** @type {any} */ c) => `${c.status}:${c.id}`);
}

/**
 * Cubo texturizado de referência (correto): normal plana, MR uniforme válido, base sRGB.
 * @param {{normal?:Buffer|null, mr?:Buffer|null, base?:Buffer|null, occ?:Buffer|null, factors?:any, size?:number}} [o]
 */
export function texturedCube(o = {}) {
  const b = new GlbBuilder();
  /** @type {any} */
  const pbr = { baseColorFactor: [1, 1, 1, 1], metallicFactor: 1, roughnessFactor: 1, ...(o.factors || {}) };
  /** @type {any} */
  const mat = { name: 'Mat', pbrMetallicRoughness: pbr };
  if (o.base !== null) pbr.baseColorTexture = { index: b.texture(o.base || solidPng(8, 8, [180, 180, 185, 255]), 'base') };
  if (o.mr !== null) pbr.metallicRoughnessTexture = { index: b.texture(o.mr || solidPng(8, 8, [0, 140, 255]), 'mr') };
  if (o.normal !== null) mat.normalTexture = { index: b.texture(o.normal || solidPng(8, 8, [128, 128, 255]), 'normal') };
  if (o.occ) mat.occlusionTexture = { index: b.texture(o.occ, 'occ') };
  if (pbr.baseColorTexture) pbr.baseColorFactor = [1, 1, 1, 1];
  b.mesh({ ...cube(o.size ?? 0.1), material: b.material(mat), name: 'Body' });
  return b.build();
}
