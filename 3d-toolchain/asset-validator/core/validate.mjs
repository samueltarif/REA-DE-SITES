// @ts-check
// Orquestração: executa inspetores e validadores em ordem, isola falhas internas e monta o relatório do asset.
import { readFileSync } from 'node:fs';
import { loadAsset } from './asset.mjs';
import { Collector, STATUS } from './result.mjs';
import { classify } from './classify.mjs';
import { budgetProfile } from './config.mjs';
import { mergeManifests } from './manifest.mjs';
import { inspectReferences } from '../inspectors/references.mjs';
import { inspectBounds } from '../inspectors/bounds.mjs';
import { inspectValues } from '../inspectors/values.mjs';
import { inspectExtensions } from '../inspectors/extensions.mjs';
import { inspectKhronos } from '../inspectors/khronos.mjs';
import { validateTextures } from '../validators/textures.mjs';
import { validateMaterials } from '../validators/materials.mjs';
import { validateGeometry } from '../validators/geometry.mjs';
import { validateAnimations, nodeStructure } from '../validators/animation.mjs';
import { validateAssembly } from '../validators/assembly.mjs';
import { validatePerformance } from '../validators/performance.mjs';
import { validateLicense } from '../validators/license.mjs';

export const TOOL = { nome: 'rea-asset-validator', versao: '0.1.0' };

/**
 * @param {string|Buffer} input caminho do GLB/glTF ou bytes
 * @param {{cfg:any, profile?:string, manifests?:{file:string,data:any}[], khronos?:boolean, strict?:boolean, name?:string}} opts
 */
export async function validateAsset(input, opts) {
  const { cfg } = opts;
  const profile = budgetProfile(cfg, opts.profile || 'DEVELOPMENT');
  const raw = typeof input === 'string' ? readFileSync(input) : input;
  const asset = loadAsset(typeof input === 'string' ? input : raw, opts.name);
  const manifest = mergeManifests(opts.manifests || []);
  const c = new Collector().merge(asset.checks);
  /** @type {any} */
  const out = { textures: [], materials: [], geometry: null, animations: [], performance: null, license: null, khronos: null, pivots: [] };
  /** @param {string} stage @param {string} cat @param {() => any} fn */
  const guard = async (stage, cat, fn) => {
    try { return await fn(); } catch (e) {
      c.notVerified(`INTERNAL_${stage}`, cat, `Etapa ${stage} interrompida por erro interno: ${/** @type {Error} */ (e).message}`);
      return null;
    }
  };
  if (asset.ok) {
    c.merge(inspectReferences(asset));
    c.merge(inspectBounds(asset));
    c.merge(inspectExtensions(asset, cfg));
    const structural = c.items.some((x) => x.status === STATUS.FAIL && x.severity === 'P0' && x.category === 'estrutura');
    const values = await guard('VALORES', 'estrutura', () => inspectValues(asset));
    if (values) c.merge(values.checks);
    const k = await guard('KHRONOS', 'estrutura', () => inspectKhronos(asset, raw, cfg, { enabled: opts.khronos !== false }));
    if (k) { c.merge(k.checks); out.khronos = k.summary; }
    const blocked = structural || c.items.some((x) => x.id === 'INDEX_RANGE' && x.status === STATUS.FAIL);
    if (blocked) {
      for (const cat of ['texturas', 'materiais', 'geometria', 'animacoes', 'performance']) {
        c.notVerified('DEPENDS_ON_STRUCTURE', cat, 'Não analisado: a estrutura do arquivo tem falha crítica (P0) que torna a leitura dos dados não confiável.');
      }
    } else {
      const tex = await guard('TEXTURAS', 'texturas', () => validateTextures(asset, cfg, profile));
      if (tex) { c.merge(tex.checks); out.textures = tex.records; }
      const mats = await guard('MATERIAIS', 'materiais', () => validateMaterials(asset, out.textures, cfg, manifest));
      if (mats) { c.merge(mats.checks); out.materials = mats.effective; }
      const geo = await guard('GEOMETRIA', 'geometria', () => validateGeometry(asset, cfg, manifest));
      if (geo) { c.merge(geo.checks); out.geometry = { totais: geo.totals, primitivas: geo.primitives }; }
      const anim = await guard('ANIMACOES', 'animacoes', () => validateAnimations(asset));
      if (anim) { c.merge(anim.checks); out.animations = anim.animations; }
      const nodes = await guard('NODES', 'animacoes', () => nodeStructure(asset.json));
      if (nodes) { c.merge(nodes.checks); out.pivots = nodes.pivots; }
      const asm = await guard('MONTAGEM', 'animacoes', () => validateAssembly(asset.json, manifest));
      if (asm) c.merge(asm);
      const perf = await guard('PERFORMANCE', 'performance', () => validatePerformance(asset, out.textures, out.geometry, cfg, profile, manifest));
      if (perf) { c.merge(perf.checks); out.performance = perf.metrics; }
    }
    const lic = await guard('LICENCA', 'licenciamento', () => validateLicense(asset, cfg, profile, manifest));
    if (lic) { c.merge(lic.checks); out.license = lic.license; }
  }
  const cls = classify(c.items, profile, { strict: opts.strict });
  return {
    ferramenta: TOOL,
    geradoEm: new Date().toISOString(),
    arquivo: asset.path || asset.name,
    nome: asset.name,
    sha256: asset.sha256,
    bytes: asset.bytes,
    perfil: profile.name,
    manifestos: manifest?.arquivos || [],
    ...cls,
    verificacoes: c.items,
    texturas: slimTextures(out.textures, c.items),
    materiais: out.materials,
    geometria: out.geometry,
    animacoes: out.animations,
    pivos: out.pivots,
    performance: out.performance,
    licenca: out.license,
    khronos: out.khronos,
  };
}

/** Mantém miniaturas só das imagens citadas em FAIL/WARN de textura. @param {any[]} recs @param {any[]} checks */
function slimTextures(recs, checks) {
  const flagged = checks.filter((c) => c.category === 'texturas' && (c.status === 'FAIL' || c.status === 'WARN')).map((c) => c.target || '').join('\n');
  return recs.map((r) => {
    const keepThumb = flagged.includes(`imagem[${r.index}] `);
    const stats = r.stats ? { ...r.stats, thumbnail: keepThumb ? r.stats.thumbnail : undefined } : null;
    return { ...r, stats, usages: r.usages.map((/** @type {any} */ u) => ({ material: u.material, slot: u.slot, role: u.role })) };
  });
}
