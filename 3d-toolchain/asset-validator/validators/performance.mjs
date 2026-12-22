// @ts-check
// Performance potencial (CALCULADA, não medida): composição do arquivo, memória estimada, draw calls,
// compressão e compatibilidade com Meshopt/Draco/WebP/KTX2, comparadas a um perfil de orçamento.
import { Collector, NATURE } from '../core/result.mjs';
import { elementSize } from '../core/accessors.mjs';
import { traverseScene } from '../core/transforms.mjs';

/**
 * @param {import('../core/asset.mjs').Asset} asset @param {any[]} texRecords @param {any} geometry
 * @param {any} cfg @param {any} profile @param {any} manifest
 */
export function validatePerformance(asset, texRecords, geometry, cfg, profile, manifest) {
  const c = new Collector();
  const j = asset.json;
  const comp = composition(asset);
  const vram = texRecords.reduce((s, r) => {
    const w = r.stats?.width || r.header?.width || 0; const h = r.stats?.height || r.header?.height || 0;
    return s + w * h * 4;
  }, 0);
  let drawCalls = 0;
  traverseScene(j, (i) => { const m = j.nodes[i].mesh; if (m !== undefined) drawCalls += (j.meshes?.[m]?.primitives || []).length; });
  const exts = new Set(j.extensionsUsed || []);
  const metrics = {
    tipo: 'CALCULADO',
    bytesTotal: comp.total, composicao: comp.parts,
    percentual: Object.fromEntries(Object.entries(comp.parts).map(([k, v]) => [k, +((100 * v) / Math.max(1, comp.total)).toFixed(2)])),
    memoriaTexturasBytes: vram, memoriaTexturasComMipmapsBytes: Math.round((vram * 4) / 3),
    memoriaGeometriaBytes: geometryMemory(j), drawCallsMinimas: drawCalls,
    triangulos: (geometry?.totais ?? geometry?.totals)?.triangulos ?? null, materiais: (j.materials || []).length,
    texturasDuplicadasBytes: duplicateBytes(texRecords),
    compressao: {
      geometria: cfg.rules.extensions.geometryCompression.filter((/** @type {string} */ e) => exts.has(e)),
      texturas: [...new Set(texRecords.map((r) => r.mime).filter(Boolean))],
    },
    compatibilidade: compatibility(j, texRecords, cfg),
    somenteRuntime: ['FPS', 'tempo de carregamento', 'memória de GPU real', 'tempo de decodificação', 'custo de shader'],
  };
  const budget = {
    maxFileBytes: [metrics.bytesTotal, profile.maxFileBytes, 'Tamanho do arquivo'],
    maxTextureVramBytes: [metrics.memoriaTexturasComMipmapsBytes, profile.maxTextureVramBytes, 'Memória estimada de texturas (com mipmaps)'],
    maxTriangles: [metrics.triangulos || 0, profile.maxTriangles, 'Triângulos'],
    maxDrawCalls: [drawCalls, profile.maxDrawCalls, 'Draw calls mínimas'],
  };
  const fail = profile.overBudgetAction === 'FAIL';
  for (const [key, [value, limit, label]] of Object.entries(budget)) {
    if (value > limit) {
      const msg = `${label}: ${fmt(value)} acima do orçamento ${profile.name} (${fmt(limit)}).`;
      if (fail) c.fail(`BUDGET_${key}`, 'performance', 'P2', msg, { nature: NATURE.ERRO, evidence: { valor: value, limite: limit, perfil: profile.name } });
      else c.warn(`BUDGET_${key}`, 'performance', 'P2', msg, { nature: NATURE.ANOMALIA, evidence: { valor: value, limite: limit, perfil: profile.name } });
    } else c.pass(`BUDGET_${key}`, 'performance', `${label}: ${fmt(value)} dentro do orçamento ${profile.name}.`);
  }
  const target = manifest?.budget?.targetBytes;
  if (target) {
    if (metrics.bytesTotal > target[1]) c.warn('BUDGET_TARGET', 'performance', 'P2', `Tamanho ${fmt(metrics.bytesTotal)} acima da meta do projeto (${fmt(target[0])}–${fmt(target[1])}).`, { nature: NATURE.ANOMALIA, evidence: { meta: target, fonte: manifest.budget.source } });
    else c.pass('BUDGET_TARGET', 'performance', `Tamanho ${fmt(metrics.bytesTotal)} dentro/abaixo da meta (${fmt(target[0])}–${fmt(target[1])}).`);
  }
  const texPct = metrics.percentual.texturas || 0;
  const compressedTex = metrics.compressao.texturas.some((m) => m === 'image/webp' || m === 'image/ktx2' || m === 'image/avif');
  if (texPct >= 70 && !compressedTex && metrics.composicao.texturas > 2e6) {
    c.warn('TEXTURE_COMPRESSION_OPPORTUNITY', 'performance', 'P2', `Texturas são ${texPct}% do arquivo (${fmt(metrics.composicao.texturas)}) em ${metrics.compressao.texturas.join('/')}: principal oportunidade de redução (WebP/KTX2, resolução).`, { nature: NATURE.ANOMALIA, recommendation: 'Converter cor/ORM para WebP ou KTX2 ETC1S e normais para KTX2 UASTC; KTX2 também reduz memória de GPU.' });
  }
  if (metrics.texturasDuplicadasBytes) c.warn('DUPLICATE_TEXTURE_BYTES', 'performance', 'P2', `${fmt(metrics.texturasDuplicadasBytes)} em texturas duplicadas.`, { nature: NATURE.ANOMALIA });
  if (!metrics.compressao.geometria.length && (metrics.composicao.geometria || 0) > 1e6) c.warn('GEOMETRY_UNCOMPRESSED', 'performance', 'P3', `Geometria sem compressão (${fmt(metrics.composicao.geometria)}); Meshopt é suportado pelo runtime.`, { nature: NATURE.INFO });
  c.notVerified('RUNTIME_METRICS', 'performance', `Métricas somente de runtime não medidas: ${metrics.somenteRuntime.join(', ')}.`, { nature: NATURE.INFO });
  return { checks: c.items, metrics };
}

/** @param {number} v */
function fmt(v) { return v >= 1e6 ? `${(v / 1e6).toFixed(2)} MB` : v >= 1e3 && v > 9999 ? `${(v / 1e3).toFixed(1)} kB` : String(v); }

/** Bytes por categoria, atribuindo cada bufferView uma vez. @param {import('../core/asset.mjs').Asset} asset */
function composition(asset) {
  const j = asset.json;
  /** @type {Map<number, string>} */
  const owner = new Map();
  const tangentViews = new Set();
  /** @param {number|undefined} acc @param {string} cat */
  const claim = (acc, cat) => { const bv = j.accessors?.[acc ?? -1]?.bufferView; if (bv !== undefined && !owner.has(bv)) owner.set(bv, cat); };
  (j.meshes || []).forEach((/** @type {any} */ m) => m.primitives.forEach((/** @type {any} */ p) => {
    for (const [a, i] of Object.entries(p.attributes || {})) { if (a === 'TANGENT') { const bv = j.accessors?.[i]?.bufferView; if (bv !== undefined) tangentViews.add(bv); } claim(/** @type {number} */ (i), 'geometria'); }
    claim(p.indices, 'geometria');
  }));
  (j.animations || []).forEach((/** @type {any} */ a) => (a.samplers || []).forEach((/** @type {any} */ s) => { claim(s.input, 'animacao'); claim(s.output, 'animacao'); }));
  (j.images || []).forEach((/** @type {any} */ im) => { if (im.bufferView !== undefined && !owner.has(im.bufferView)) owner.set(im.bufferView, 'texturas'); });
  /** @type {Record<string, number>} */
  const parts = { texturas: 0, geometria: 0, tangentes: 0, animacao: 0, auxiliares: 0 };
  (j.bufferViews || []).forEach((/** @type {any} */ v, i) => {
    const cat = owner.get(i) || 'auxiliares';
    parts[cat] += v.byteLength;
    if (tangentViews.has(i)) parts.tangentes += v.byteLength;
  });
  let total = asset.bytes;
  (j.images || []).forEach((/** @type {any} */ im, i) => { if (im.uri && !im.uri.startsWith('data:')) { const d = asset.imageBytes(i).data; if (d) { parts.texturas += d.length; total += d.length; } } });
  (j.buffers || []).forEach((/** @type {any} */ b) => { if (b.uri && !b.uri.startsWith('data:')) total += b.byteLength; });
  const accounted = parts.texturas + parts.geometria + parts.animacao + parts.auxiliares;
  parts.estruturaJsonEPadding = Math.max(0, total - accounted);
  return { total, parts };
}

/** @param {any} j */
function geometryMemory(j) {
  const accs = new Set();
  (j.meshes || []).forEach((/** @type {any} */ m) => m.primitives.forEach((/** @type {any} */ p) => { Object.values(p.attributes || {}).forEach((a) => accs.add(a)); if (p.indices !== undefined) accs.add(p.indices); }));
  let bytes = 0;
  for (const a of accs) { const acc = j.accessors?.[/** @type {number} */ (a)]; if (acc) bytes += acc.count * elementSize(acc); }
  return bytes;
}

/** @param {any[]} recs */
function duplicateBytes(recs) {
  const seen = new Set(); let waste = 0;
  for (const r of recs) { const k = r.stats?.pixelHash || r.sha256; if (!k) continue; if (seen.has(k)) waste += r.bytes; else seen.add(k); }
  return waste;
}

/** @param {any} j @param {any[]} recs @param {any} cfg */
function compatibility(j, recs, cfg) {
  const rt = cfg.runtimeSupport || {};
  const triangles = (j.meshes || []).every((/** @type {any} */ m) => m.primitives.every((/** @type {any} */ p) => (p.mode ?? 4) === 4));
  const dims = recs.map((r) => [r.stats?.width || r.header?.width || 0, r.stats?.height || r.header?.height || 0]);
  const mult4 = dims.every(([w, h]) => w % 4 === 0 && h % 4 === 0);
  const normals = recs.filter((r) => r.usages?.some((/** @type {any} */ u) => u.role === 'normal')).length;
  return {
    meshopt: { formato: true, runtime: rt.EXT_meshopt_compression ?? null, nota: 'Aplicável a qualquer geometria; quantização exige validar precisão.' },
    draco: { formato: triangles, runtime: rt.KHR_draco_mesh_compression ?? null, nota: triangles ? 'Primitivas triangulares.' : 'Há primitivas não triangulares.' },
    webp: { formato: recs.length > 0, runtime: rt.EXT_texture_webp ?? null, nota: normals ? `${normals} normal map(s): usar WebP sem perdas ou KTX2 UASTC.` : 'Sem normal maps.' },
    ktx2: { formato: recs.length > 0 && mult4, runtime: rt.KHR_texture_basisu ?? null, nota: mult4 ? 'Dimensões múltiplas de 4.' : 'Há dimensões não múltiplas de 4.' },
  };
}
