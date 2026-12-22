// @ts-check
// Finalidade real de cada imagem: percorre materiais (núcleo + extensões KHR) e mapeia imagem → usos.

/** Slots do núcleo glTF: caminho → papel. */
const CORE_SLOTS = [
  ['baseColorTexture', 'baseColor', (/** @type {any} */ m) => m.pbrMetallicRoughness?.baseColorTexture],
  ['metallicRoughnessTexture', 'metallicRoughness', (/** @type {any} */ m) => m.pbrMetallicRoughness?.metallicRoughnessTexture],
  ['normalTexture', 'normal', (/** @type {any} */ m) => m.normalTexture],
  ['occlusionTexture', 'occlusion', (/** @type {any} */ m) => m.occlusionTexture],
  ['emissiveTexture', 'emissive', (/** @type {any} */ m) => m.emissiveTexture],
];

/** Papel de um slot de extensão pelo nome do campo. @param {string} key */
function extensionRole(key) {
  if (/normal/i.test(key)) return 'normal';
  if (/color/i.test(key)) return 'color';
  return 'data';
}

/**
 * Índice da imagem efetivamente usada por uma textura (extensões de formato têm prioridade).
 * @param {any} json @param {number} texIndex
 */
export function textureImage(json, texIndex) {
  const t = json.textures?.[texIndex];
  if (!t) return undefined;
  for (const ext of ['KHR_texture_basisu', 'EXT_texture_webp', 'EXT_texture_avif']) {
    if (t.extensions?.[ext]?.source !== undefined) return t.extensions[ext].source;
  }
  return t.source;
}

/**
 * @typedef {{material:string, materialIndex:number, slot:string, role:string, texture:number, texCoord:number, scale?:number, strength?:number, transform?:any}} Usage
 */

/**
 * @param {any} json
 * @returns {{byImage: Map<number, Usage[]>, orphanSlots: Usage[]}}
 */
export function mapTextureUsage(json) {
  /** @type {Map<number, Usage[]>} */
  const byImage = new Map();
  /** @type {Usage[]} */
  const orphanSlots = [];
  (json.materials || []).forEach((/** @type {any} */ m, mi) => {
    const name = m.name || `material${mi}`;
    /** @param {string} slot @param {string} role @param {any} info */
    const add = (slot, role, info) => {
      if (!info || info.index === undefined) return;
      /** @type {Usage} */
      const u = { material: name, materialIndex: mi, slot, role, texture: info.index, texCoord: info.texCoord ?? 0, scale: info.scale, strength: info.strength, transform: info.extensions?.KHR_texture_transform };
      const img = textureImage(json, info.index);
      if (img === undefined || !json.images?.[img]) { orphanSlots.push(u); return; }
      if (!byImage.has(img)) byImage.set(img, []);
      /** @type {Usage[]} */ (byImage.get(img)).push(u);
    };
    for (const [slot, role, get] of CORE_SLOTS) add(/** @type {string} */ (slot), /** @type {string} */ (role), /** @type {Function} */ (get)(m));
    for (const [ext, val] of Object.entries(m.extensions || {})) {
      for (const [key, info] of Object.entries(/** @type {any} */ (val) || {})) {
        if (info && typeof info === 'object' && 'index' in info) add(`${ext}.${key}`, extensionRole(key), info);
      }
    }
  });
  return { byImage, orphanSlots };
}

/** Papéis cujo conteúdo é dado linear (não cor). */
export const DATA_ROLES = new Set(['metallicRoughness', 'occlusion', 'normal', 'data']);
