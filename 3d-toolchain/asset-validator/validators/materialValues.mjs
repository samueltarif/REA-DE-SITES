// @ts-check
// Valores efetivos de materiais glTF: fatores × estatísticas das texturas (espaço linear).
import { textureImage } from './textureUsage.mjs';
import { linearToHex } from '../core/color.mjs';

/**
 * @param {any} json @param {number} mi @param {Map<number, any>} texByImage registros de textura por índice de imagem
 */
export function effectiveMaterial(json, mi, texByImage) {
  const m = json.materials[mi];
  const p = m.pbrMetallicRoughness || {};
  /** @param {any} info */
  const stats = (info) => (info ? texByImage.get(/** @type {number} */ (textureImage(json, info.index)))?.stats ?? null : null);
  const bcf = p.baseColorFactor || [1, 1, 1, 1];
  const bcStats = stats(p.baseColorTexture);
  const mrStats = stats(p.metallicRoughnessTexture);
  const rf = p.roughnessFactor ?? 1; const mf = p.metallicFactor ?? 1;
  const ext = m.extensions || {};
  /** @type {{verificavel: boolean, motivo?: string}} */
  const status = { verificavel: true };
  if (p.baseColorTexture && !bcStats) { status.verificavel = false; status.motivo = 'textura base color não decodificada'; }
  if (p.metallicRoughnessTexture && !mrStats) { status.verificavel = false; status.motivo = 'textura metallic-roughness não decodificada'; }
  const baseLin = bcStats ? bcStats.linearMeanRGB.map((/** @type {number} */ v, /** @type {number} */ k) => v * bcf[k]) : bcf.slice(0, 3);
  const g = mrStats?.porCanal[1]; const b = mrStats?.porCanal[2];
  const transStats = stats(ext.KHR_materials_transmission?.transmissionTexture);
  const transmission = ext.KHR_materials_transmission ? (ext.KHR_materials_transmission.transmissionFactor ?? 0) * (transStats ? transStats.porCanal[0].mean / 255 : 1) : 0;
  return {
    name: m.name || `material${mi}`,
    index: mi,
    ...status,
    baseColorLinear: baseLin.map((/** @type {number} */ v) => +v.toFixed(5)),
    baseColorHex: linearToHex(baseLin),
    alpha: bcf[3],
    roughness: { media: +(rf * (g ? g.mean / 255 : 1)).toFixed(4), min: +(rf * (g ? g.min / 255 : 1)).toFixed(4), max: +(rf * (g ? g.max / 255 : 1)).toFixed(4) },
    metallic: { media: +(mf * (b ? b.mean / 255 : 1)).toFixed(4), min: +(mf * (b ? b.min / 255 : 1)).toFixed(4), max: +(mf * (b ? b.max / 255 : 1)).toFixed(4) },
    transmission: +transmission.toFixed(4),
    ior: ext.KHR_materials_ior?.ior ?? 1.5,
    fatores: { baseColorFactor: bcf, metallicFactor: mf, roughnessFactor: rf, emissiveFactor: m.emissiveFactor || [0, 0, 0] },
    texturas: {
      baseColor: !!p.baseColorTexture, metallicRoughness: !!p.metallicRoughnessTexture, normal: !!m.normalTexture,
      normalScale: m.normalTexture?.scale ?? (m.normalTexture ? 1 : undefined), occlusion: !!m.occlusionTexture,
      occlusionStrength: m.occlusionTexture?.strength, emissive: !!m.emissiveTexture,
    },
    alphaMode: m.alphaMode || 'OPAQUE', alphaCutoff: m.alphaCutoff, doubleSided: !!m.doubleSided,
    extensoes: Object.keys(ext),
    clearcoat: ext.KHR_materials_clearcoat?.clearcoatFactor,
    anisotropy: ext.KHR_materials_anisotropy ? { strength: ext.KHR_materials_anisotropy.anisotropyStrength ?? 0, rotation: ext.KHR_materials_anisotropy.anisotropyRotation ?? 0 } : undefined,
    textureTransform: collectTransforms(m),
  };
}

/** @param {any} m */
function collectTransforms(m) {
  /** @type {Record<string, any>} */
  const out = {};
  /** @param {string} k @param {any} info */
  const take = (k, info) => { const t = info?.extensions?.KHR_texture_transform; if (t) out[k] = t; };
  const p = m.pbrMetallicRoughness || {};
  take('baseColor', p.baseColorTexture); take('metallicRoughness', p.metallicRoughnessTexture);
  take('normal', m.normalTexture); take('occlusion', m.occlusionTexture); take('emissive', m.emissiveTexture);
  return Object.keys(out).length ? out : undefined;
}
