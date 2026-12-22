// @ts-check
// Validação geométrica: normais, tangentes, UVs, degenerados, fragmentação, duplicação e escala.
import { Collector, NATURE } from '../core/result.mjs';
import { AccessorError } from '../core/accessors.mjs';
import { primitiveMetrics } from '../inspectors/geometry.mjs';
import { traverseScene, expandBox } from '../core/transforms.mjs';

/** @param {import('../core/asset.mjs').Asset} asset @param {any} cfg @param {any} manifest */
export function validateGeometry(asset, cfg, manifest) {
  const c = new Collector();
  const r = cfg.rules.geometry;
  const j = asset.json;
  const openAllowed = new Set(manifest?.geometry?.openMeshesAllowed || []);
  /** @type {any[]} */
  const prims = [];
  (j.meshes || []).forEach((/** @type {any} */ m, mi) => (m.primitives || []).forEach((/** @type {any} */ p, pi) => {
    const label = `${m.name || 'mesh' + mi}#${pi}`;
    const mat = j.materials?.[p.material];
    const needsUv = !!mat && usesTexCoord0(mat);
    if (p.extensions?.KHR_draco_mesh_compression || p.attributes?.POSITION === undefined) {
      c.notVerified('GEOMETRY_PRIMITIVE', 'geometria', `${label}: geometria ${p.attributes?.POSITION === undefined ? 'sem POSITION' : 'comprimida com Draco'} não analisada.`, { target: label });
      return;
    }
    try {
      const metrics = primitiveMetrics(asset, p, r);
      prims.push({ label, mesh: mi, primitive: pi, material: mat?.name, needsUv, ...metrics });
      primitiveRules(label, metrics, needsUv, openAllowed.has(m.name), r, c);
    } catch (e) {
      if (!(e instanceof AccessorError)) throw e;
      c.notVerified('GEOMETRY_PRIMITIVE', 'geometria', `${label}: ${e.message}.`, { target: label });
    }
  }));
  aggregate(c, r.aggregateAbove);
  const totals = summarize(prims, j);
  sceneScale(j, prims, r, c, totals);
  if (prims.length && !c.items.some((x) => x.status === 'FAIL' || x.status === 'WARN')) c.pass('GEOMETRY', 'geometria', `${prims.length} primitiva(s) sem defeitos geométricos detectados.`);
  return { checks: c.items, primitives: prims, totals };
}

/** Agrupa avisos repetidos por primitiva num único item (evita centenas de linhas em CAD multipeça). @param {Collector} c @param {number} limit */
function aggregate(c, limit) {
  /** @type {Map<string, any[]>} */
  const groups = new Map();
  for (const it of c.items) if (it.status === 'WARN') { const k = `${it.id}|${it.severity}`; if (!groups.has(k)) groups.set(k, []); /** @type {any[]} */ (groups.get(k)).push(it); }
  for (const list of groups.values()) {
    if (list.length <= limit) continue;
    const first = list[0];
    c.items = c.items.filter((x) => !list.includes(x));
    c.warn(first.id, 'geometria', first.severity, `${list.length} primitivas: ${first.message.replace(/^[^:]+: /, '')} (e similares).`, { nature: first.nature, target: `${list.length} primitivas`, evidence: { primitivas: list.slice(0, 30).map((x) => x.message) } });
  }
}

/** @param {any} mat */
function usesTexCoord0(mat) {
  const infos = [mat.pbrMetallicRoughness?.baseColorTexture, mat.pbrMetallicRoughness?.metallicRoughnessTexture, mat.normalTexture, mat.occlusionTexture, mat.emissiveTexture];
  return infos.some((t) => t && (t.texCoord ?? 0) === 0);
}

/** @param {string} t @param {any} m @param {boolean} needsUv @param {boolean} openOk @param {any} r @param {Collector} c */
function primitiveRules(t, m, needsUv, openOk, r, c) {
  const topo = m.topology;
  if (!topo) { c.skip('GEOMETRY_TOPOLOGY', 'geometria', `${t}: primitiva de pontos/linhas (modo ${m.mode}).`, { target: t }); return; }
  if (!m.normals) c.warn('NORMALS_MISSING', 'geometria', 'P1', `${t}: sem atributo NORMAL (o carregador gera normais facetadas).`, { nature: NATURE.ANOMALIA, target: t });
  else if (m.normals.nulosPct > r.nullNormalFailPct) c.fail('NORMALS_NULL', 'geometria', 'P1', `${t}: ${m.normals.nulos} normais de comprimento zero (${m.normals.nulosPct}%).`, { nature: NATURE.ERRO, target: t, evidence: m.normals });
  else if (m.normals.nulos || m.normals.naoUnitarios) c.warn('NORMALS_LENGTH', 'geometria', 'P2', `${t}: ${m.normals.nulos} normais nulas e ${m.normals.naoUnitarios} não unitárias.`, { nature: NATURE.ERRO, target: t, evidence: m.normals });
  if (m.tangents) {
    const tg = m.tangents;
    if (tg.nulosPct > r.nullTangentFailPct || tg.wInvalido) c.fail('TANGENTS_INVALID', 'geometria', 'P1', `${t}: ${tg.nulos} tangentes nulas (${tg.nulosPct}%), ${tg.wInvalido} com w ≠ ±1 — normal map e anisotropia quebram nesses vértices.`, { nature: NATURE.ERRO, target: t, evidence: tg });
    else if (tg.nulos || tg.naoUnitarios) c.warn('TANGENTS_LENGTH', 'geometria', 'P2', `${t}: ${tg.nulos} tangentes nulas, ${tg.naoUnitarios} não unitárias.`, { nature: NATURE.ERRO, target: t, evidence: tg });
  }
  if (needsUv && !m.uv) c.fail('UV_MISSING', 'geometria', 'P1', `${t}: material usa textura em TEXCOORD_0, mas a primitiva não tem UV.`, { nature: NATURE.ERRO, target: t });
  else if (m.uv && m.uv.degeneradosPct > r.uvDegeneratePctWarn) c.warn('UV_DEGENERATE', 'geometria', 'P2', `${t}: ${m.uv.degeneradosPct}% dos triângulos com área UV nula (textura esticada).`, { nature: NATURE.ANOMALIA, target: t });
  const degPct = (100 * topo.degenerateTriangles) / Math.max(1, m.triangles);
  if (degPct > r.degenerateFailPct && m.triangles >= r.degenerateFailMinTriangles) c.fail('DEGENERATE_TRIANGLES', 'geometria', 'P1', `${t}: ${topo.degenerateTriangles} triângulos degenerados (${degPct.toFixed(2)}%).`, { nature: NATURE.ERRO, target: t });
  else if (degPct > r.degenerateWarnPct) c.warn('DEGENERATE_TRIANGLES', 'geometria', 'P2', `${t}: ${topo.degenerateTriangles} triângulo(s) degenerado(s) (${degPct.toFixed(3)}%).`, { nature: NATURE.ERRO, target: t });
  if (m.exactDuplicatePct > r.exactDuplicatePctWarn) c.warn('VERTEX_DUPLICATION', 'geometria', 'P2', `${t}: ${m.exactDuplicates} vértices (${m.exactDuplicatePct}%) idênticos a outro em posição, normal e UV: duplicação desnecessária (×${m.duplicationRatio} vértices por posição).`, { nature: NATURE.ERRO, target: t, recommendation: 'Soldar vértices (weld/merge by distance) antes de exportar.' });
  const f = r.fragmentation;
  if (m.triangles >= f.minTriangles && !openOk) {
    const evidence = { ...topo, triangulos: m.triangles };
    const frag = (topo.smallIslands >= f.smallIslandMinCount && topo.smallIslandPct >= f.smallIslandPctFail)
      || (topo.boundaryEdgeRatio >= f.boundaryEdgeRatioFail && topo.islands >= f.fragmentIslandsMin);
    if (frag) c.fail('GEOMETRY_FRAGMENTATION', 'geometria', 'P1', `${t}: fragmentação geométrica — ${topo.islands} ilhas (${topo.smallIslandPct}% com ≤ ${f.smallIslandMaxTriangles} triângulos), ${topo.boundaryEdges} arestas de borda (${(topo.boundaryEdgeRatio * 100).toFixed(1)}% das arestas) após solda posicional.`, { nature: NATURE.ERRO, target: t, evidence });
    else if (topo.boundaryEdgeRatio >= f.boundaryEdgeRatioWarn) c.warn('GEOMETRY_OPEN', 'geometria', 'P2', `${t}: ${topo.boundaryEdges} arestas de borda (${(topo.boundaryEdgeRatio * 100).toFixed(1)}%): malha aberta ou rasgada.`, { nature: NATURE.ANOMALIA, target: t, evidence });
  }
  const sh = m.shading; const sr = r.shading;
  if (sh && m.vertices >= sr.minVertices) {
    const ev = { ...sh, limiarRasoGraus: sr.shallowMaxDeg };
    if (sh.divisoesRasasPct >= sr.shallowSplitPctFail) c.fail('SHADING_FRAGMENTATION', 'geometria', 'P1', `${t}: ${sh.divisoesRasasPct}% das posições têm normais divididas em ângulo raso (< ${sr.shallowMaxDeg}°): superfície lisa renderizada facetada/fragmentada.`, { nature: NATURE.ERRO, target: t, evidence: ev, recommendation: 'Soldar antes de suavizar; usar auto smooth/weighted normals em vez de EdgeSplit sobre malha decimada.' });
    else if (sh.divisoesRasasPct >= sr.shallowSplitPctWarn) c.warn('SHADING_FRAGMENTATION', 'geometria', 'P2', `${t}: ${sh.divisoesRasasPct}% das posições com normais divididas em ângulo raso.`, { nature: NATURE.ANOMALIA, target: t, evidence: ev });
    else if (sh.posicoesDivididas) c.pass('HARD_EDGES', 'geometria', `${t}: ${sh.posicoesDivididasPct}% das posições com arestas duras, quase todas em ângulo ≥ ${sr.shallowMaxDeg}° (intencionais).`, { nature: NATURE.VALIDO, target: t });
  }
  if (topo.nonManifoldEdges) c.warn('NON_MANIFOLD', 'geometria', 'P3', `${t}: ${topo.nonManifoldEdges} arestas não-manifold (comum em CAD; relevante para booleanos/impressão, não para renderização).`, { nature: NATURE.ANOMALIA, target: t });
}

/** @param {any[]} prims @param {any} j */
function summarize(prims, j) {
  const sum = (/** @type {(p:any)=>number} */ f) => prims.reduce((s, p) => s + (f(p) || 0), 0);
  return {
    malhas: (j.meshes || []).length, primitivas: prims.length, materiais: (j.materials || []).length,
    vertices: sum((p) => p.vertices), posicoesUnicas: sum((p) => p.uniquePositions), triangulos: sum((p) => p.triangles),
    degenerados: sum((p) => p.topology?.degenerateTriangles), ilhas: sum((p) => p.topology?.islands),
    arestasBorda: sum((p) => p.topology?.boundaryEdges), arestasNaoManifold: sum((p) => p.topology?.nonManifoldEdges),
    tangentesNulas: sum((p) => p.tangents?.nulos), normaisNulas: sum((p) => p.normals?.nulos),
  };
}

/** @param {any} j @param {any[]} prims @param {any} r @param {Collector} c @param {any} totals */
function sceneScale(j, prims, r, c, totals) {
  const boxes = new Map(prims.map((p) => [p.mesh, p]));
  const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
  traverseScene(j, (i, world) => {
    const mesh = j.nodes[i].mesh;
    if (mesh === undefined) return;
    for (const p of prims.filter((x) => x.mesh === mesh)) expandBox([p.bbox.min, p.bbox.max], world, min, max);
  });
  if (!boxes.size || !Number.isFinite(min[0])) return;
  const size = max.map((v, k) => +(v - min[k]).toFixed(6));
  totals.bboxMundo = { min, max, dimensoes: size };
  const extent = Math.max(...size);
  if (extent < r.scale.minExtentMeters || extent > r.scale.maxExtentMeters) {
    c.warn('SCENE_SCALE', 'geometria', 'P2', `Maior dimensão da cena ${extent} m fora de [${r.scale.minExtentMeters}, ${r.scale.maxExtentMeters}] m: provável erro de unidade (mm × m).`, { nature: NATURE.ANOMALIA, evidence: { dimensoes: size } });
  } else c.pass('SCENE_SCALE', 'geometria', `Dimensões da cena ${size.map((v) => v.toFixed(3)).join(' × ')} m.`);
}
