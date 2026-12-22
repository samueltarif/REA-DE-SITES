// @ts-check
// Converte uma inspeção de cena Blender (JSON de blender_inspect.py) em manifesto de materiais esperados.
// Permite comparar o que o Blender pretende (tint Mix, MapRange, constantes) com o que o GLB exportou.
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { readJson } from '../core/config.mjs';
import { linearToHex } from '../core/color.mjs';
import { decodeImage } from '../inspectors/imageDecode.mjs';
import { computeStats } from '../inspectors/textureStats.mjs';

/** @param {any} mat @param {string} target ex.: "Principled BSDF.Base Color" */
function sourceNode(mat, target) {
  const link = (mat.links || []).find((/** @type {string} */ l) => l.endsWith(`-> ${target}`));
  if (!link) return null;
  const from = link.split(' -> ')[0];
  const name = from.slice(0, from.lastIndexOf('.'));
  return mat.nodes.find((/** @type {any} */ n) => n.name === name) || null;
}

/** Média linear de uma textura-fonte do Blender (arquivo local). @param {any} cfg @param {any} node @param {string} blendDir */
async function imageMeanLinear(cfg, node, blendDir) {
  if (!node?.source) return null;
  const raw = node.source.startsWith('//') ? resolve(blendDir, node.source.slice(2).replace(/\\/g, '/')) : node.source;
  if (!existsSync(raw)) return null;
  const dec = await decodeImage(readFileSync(raw), cfg);
  if (!dec.ok) return null;
  return computeStats(dec, { blackMax: 2, whiteMin: 253, opaqueMin: 250 }).linearMeanRGB;
}

/**
 * @param {any} cfg @param {string} dumpFile @param {string|null} glbFile
 */
export async function manifestFromBlender(cfg, dumpFile, glbFile) {
  const dump = readJson(dumpFile);
  const blendDir = dirname(dump.blend || dumpFile);
  /** @type {Record<string, any>} */
  const materials = {};
  for (const [name, mat] of Object.entries(dump.materials || {})) {
    const p = /** @type {any} */ (mat).nodes.find((/** @type {any} */ n) => n.type === 'ShaderNodeBsdfPrincipled');
    if (!p) continue;
    /** @type {any} */
    const spec = { source: `${basename(dumpFile)} (Blender ${dump.blenderVersion || '?'})` };
    const bc = sourceNode(mat, 'Principled BSDF.Base Color');
    if (!bc && Array.isArray(p.inputs['Base Color'])) spec.expectedBaseColor = linearToHex(p.inputs['Base Color']);
    else if (bc?.type === 'ShaderNodeMix') {
      const f = bc.inputs.Factor_Float; const b = bc.inputs.B_Color;
      const a = await imageMeanLinear(cfg, sourceNode(mat, `${bc.name}.A_Color`), blendDir);
      if (a && b) spec.expectedBaseColor = linearToHex(a.map((/** @type {number} */ v, /** @type {number} */ k) => (1 - f) * v + f * b[k]));
      else if (b) spec.tint = { color: b.slice(0, 3), factor: f };
      spec.notaCor = `Nó Mix (fator ${f}) sobre textura: não exportável para glTF sem bake.`;
    }
    const rough = sourceNode(mat, 'Principled BSDF.Roughness');
    if (!rough && typeof p.inputs.Roughness === 'number') spec.roughnessRange = [Math.max(0, p.inputs.Roughness - 0.05), Math.min(1, p.inputs.Roughness + 0.05)].map((v) => +v.toFixed(3));
    else if (rough?.type === 'ShaderNodeMapRange') {
      spec.roughnessRange = [rough.inputs['To Min'], rough.inputs['To Max']];
      spec.notaRoughness = 'Nó MapRange: faixa pretendida no Blender, não exportável sem bake.';
    }
    const metal = sourceNode(mat, 'Principled BSDF.Metallic');
    if (!metal && typeof p.inputs.Metallic === 'number') spec.metallicRange = [Math.max(0, p.inputs.Metallic - 0.05), Math.min(1, p.inputs.Metallic + 0.05)].map((v) => +v.toFixed(3));
    if (Object.keys(spec).length > 1) materials[name] = spec;
  }
  return {
    descricao: `Intenção de materiais extraída da cena Blender ${basename(dump.blend || dumpFile)}.`,
    match: glbFile ? { fileNames: [basename(glbFile)] } : {},
    source: dumpFile,
    materials,
  };
}
