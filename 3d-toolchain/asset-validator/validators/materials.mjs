// @ts-check
// Validação de materiais PBR: coerência dos parâmetros exportados e comparação com manifesto/perfis físicos.
// Sem manifesto, nenhuma composição física é presumida pelo nome do material.
import { Collector, NATURE } from '../core/result.mjs';
import { deltaE76, hexToLinear, linearToHex, luminance } from '../core/color.mjs';
import { effectiveMaterial } from './materialValues.mjs';

/**
 * @param {import('../core/asset.mjs').Asset} asset @param {any[]} texRecords @param {any} cfg @param {any} manifest
 */
export function validateMaterials(asset, texRecords, cfg, manifest) {
  const c = new Collector();
  const json = asset.json;
  const mats = json.materials || [];
  const texByImage = new Map(texRecords.map((r) => [r.index, r]));
  const usedMaterials = new Set((json.meshes || []).flatMap((/** @type {any} */ m) => (m.primitives || []).map((/** @type {any} */ p) => p.material)));
  const expected = manifest?.materials || {};
  const effective = mats.map((/** @type {any} */ _, /** @type {number} */ i) => effectiveMaterial(json, i, texByImage));
  if (!mats.length) c.skip('MATERIALS', 'materiais', 'Asset sem materiais (carregadores usam material padrão).');
  for (const e of effective) {
    genericChecks(e, c, usedMaterials);
    const spec = expected[e.name];
    if (spec) compareWithSpec(e, spec, cfg, c);
  }
  const names = new Set(effective.map((/** @type {any} */ e) => e.name));
  const missing = Object.keys(expected).filter((n) => !names.has(n));
  if (missing.length) c.fail('MATERIAL_MISSING', 'materiais', 'P1', `Materiais exigidos pelo manifesto ausentes: ${missing.join(', ')}.`, { nature: NATURE.ERRO });
  if (mats.length && !Object.keys(expected).length) {
    c.notVerified('MATERIAL_INTENT', 'materiais', 'Sem manifesto de materiais: a correspondência física (borracha, aço, latão…) não foi verificada e não é deduzida pelo nome.');
  }
  return { checks: c.items, effective };
}

/** @param {any} e @param {Collector} c @param {Set<any>} used */
function genericChecks(e, c, used) {
  const t = e.name;
  if (!used.has(e.index)) c.warn('MATERIAL_UNUSED', 'materiais', 'P3', `Material ${t} não é usado por nenhuma primitiva.`, { nature: NATURE.ANOMALIA, target: t });
  const f = e.fatores;
  const outOfUnit = [['metallicFactor', f.metallicFactor], ['roughnessFactor', f.roughnessFactor], ...f.baseColorFactor.map((/** @type {number} */ v, /** @type {number} */ k) => [`baseColorFactor[${k}]`, v])].filter(([, v]) => v < 0 || v > 1);
  if (outOfUnit.length) c.fail('MATERIAL_FACTOR_RANGE', 'materiais', 'P1', `${t}: fatores fora de [0,1]: ${outOfUnit.map(([k, v]) => `${k}=${v}`).join(', ')}.`, { nature: NATURE.ERRO, target: t });
  const ns = e.texturas.normalScale;
  if (ns !== undefined && (ns <= 0 || ns > 2)) c.warn('NORMAL_SCALE', 'materiais', ns <= 0 ? 'P1' : 'P3', `${t}: normalTexture.scale = ${ns}.`, { nature: NATURE.ANOMALIA, target: t });
  const os = e.texturas.occlusionStrength;
  if (os !== undefined && (os < 0 || os > 1)) c.warn('OCCLUSION_STRENGTH', 'materiais', 'P2', `${t}: occlusionTexture.strength = ${os} fora de [0,1].`, { nature: NATURE.ERRO, target: t });
  if (e.alphaCutoff !== undefined && e.alphaMode !== 'MASK') c.warn('ALPHA_CUTOFF', 'materiais', 'P3', `${t}: alphaCutoff definido com alphaMode ${e.alphaMode} (ignorado).`, { nature: NATURE.ANOMALIA, target: t });
  if (e.alphaMode === 'BLEND' && e.alpha >= 1 && !e.texturas.baseColor) c.warn('ALPHA_UNNEEDED', 'materiais', 'P2', `${t}: alphaMode BLEND com alpha 1 e sem textura (transparência involuntária).`, { nature: NATURE.ANOMALIA, target: t });
  if (e.transmission > 0 && e.metallic.media > 0.5) c.warn('TRANSMISSION_METAL', 'materiais', 'P1', `${t}: transmissão ${e.transmission} em material metálico (${e.metallic.media}): fisicamente incoerente.`, { nature: NATURE.ANOMALIA, target: t });
  if (e.ior !== 0 && (e.ior < 1 || e.ior > 3)) c.warn('IOR_RANGE', 'materiais', 'P2', `${t}: IOR ${e.ior} fora de [1, 3].`, { nature: NATURE.ANOMALIA, target: t });
  if (e.anisotropy && (e.anisotropy.strength < 0 || e.anisotropy.strength > 1)) c.warn('ANISOTROPY_RANGE', 'materiais', 'P2', `${t}: anisotropyStrength ${e.anisotropy.strength} fora de [0,1].`, { nature: NATURE.ERRO, target: t });
  if (!e.verificavel) c.notVerified('MATERIAL_EFFECTIVE', 'materiais', `${t}: valores efetivos não calculados (${e.motivo}).`, { target: t });
  else c.pass('MATERIAL_PARAMS', 'materiais', `${t}: base ${e.baseColorHex}, metallic ${e.metallic.media}, roughness ${e.roughness.media} (efetivos).`, { target: t, evidence: { baseColorLinear: e.baseColorLinear, roughness: e.roughness, metallic: e.metallic } });
}

/** @param {any} e @param {any} spec @param {any} cfg @param {Collector} c */
function compareWithSpec(e, spec, cfg, c) {
  const t = e.name;
  if (!e.verificavel) { c.notVerified('MATERIAL_PROFILE', 'materiais', `${t}: comparação com manifesto impossível (${e.motivo}).`, { target: t }); return; }
  const mp = cfg.materialProfiles;
  const prof = spec.profile ? mp.profiles[spec.profile] : null;
  if (spec.profile && !prof) { c.fail('MATERIAL_PROFILE_UNKNOWN', 'materiais', 'P2', `${t}: perfil "${spec.profile}" inexistente em profiles/materials.json.`, { nature: NATURE.ERRO, target: t }); return; }
  const sev = spec.severity || prof?.severity || 'P1';
  const act = (spec.action || prof?.action || 'FAIL') === 'FAIL' ? 'fail' : 'warn';
  const tol = mp.roughnessTolerance;
  /** @param {string} id @param {string} label @param {number} v @param {number[]|undefined} range */
  const range = (id, label, v, range) => {
    if (!range) return;
    const ok = v >= range[0] - tol && v <= range[1] + tol;
    if (ok) c.pass(id, 'materiais', `${t}: ${label} efetivo ${v} dentro de [${range}].`, { target: t });
    else c[act](id, 'materiais', sev, `${t}: ${label} efetivo ${v} fora da faixa esperada [${range}]${spec.profile ? ` (perfil ${spec.profile})` : ''}.`, { nature: NATURE.ERRO, target: t, evidence: { efetivo: v, esperado: range, fonte: spec.source } });
  };
  range('MATERIAL_ROUGHNESS', 'roughness', e.roughness.media, spec.roughnessRange || prof?.roughness);
  range('MATERIAL_METALLIC', 'metallic', e.metallic.media, spec.metallicRange || prof?.metallic);
  if (prof?.transmission || spec.transmissionRange) range('MATERIAL_TRANSMISSION', 'transmission', e.transmission, spec.transmissionRange || prof.transmission);
  if (prof?.baseLuminance && !spec.expectedBaseColor && !spec.tint) range('MATERIAL_LUMINANCE', 'luminância da base', +luminance(e.baseColorLinear).toFixed(4), prof.baseLuminance);
  let expectedLin = spec.expectedBaseColor ? hexToLinear(spec.expectedBaseColor) : null;
  if (spec.tint) expectedLin = e.baseColorLinear.map((/** @type {number} */ v, /** @type {number} */ k) => (1 - spec.tint.factor) * v + spec.tint.factor * spec.tint.color[k]);
  if (expectedLin) {
    const de = +deltaE76(e.baseColorLinear, expectedLin).toFixed(2);
    const evidence = { exportado: e.baseColorHex, esperado: linearToHex(expectedLin), deltaE76: de, fonte: spec.source, tint: spec.tint };
    const colorAct = (spec.colorAction || 'FAIL') === 'FAIL' ? 'fail' : 'warn';
    if (de >= mp.colorTolerance.deltaE76Fail) c[colorAct]('MATERIAL_COLOR', 'materiais', sev, `${t}: cor exportada ${e.baseColorHex} difere da esperada ${evidence.esperado} (ΔE ${de}).`, { nature: NATURE.ERRO, target: t, evidence });
    else if (de >= mp.colorTolerance.deltaE76Warn) c.warn('MATERIAL_COLOR', 'materiais', 'P2', `${t}: cor ${e.baseColorHex} próxima, mas não igual à esperada ${evidence.esperado} (ΔE ${de}).`, { nature: NATURE.ANOMALIA, target: t, evidence });
    else c.pass('MATERIAL_COLOR', 'materiais', `${t}: cor exportada ${e.baseColorHex} corresponde à esperada (ΔE ${de}).`, { target: t, evidence });
  }
}
