// @ts-check
// Integridade referencial entre objetos glTF e grafo de nodes (ciclos, múltiplos pais, cenas).
import { Collector } from '../core/result.mjs';

/** Coleta todas as referências por índice: [origem, coleção alvo, índice]. @param {any} j */
function collectRefs(j) {
  /** @type {[string, string, number][]} */
  const refs = [];
  /** @param {string} from @param {string} to @param {any} idx */
  const r = (from, to, idx) => { if (idx !== undefined) refs.push([from, to, idx]); };
  /** @param {string} from @param {any} t */
  const tex = (from, t) => { if (t) r(from, 'textures', t.index); };
  (j.scenes || []).forEach((/** @type {any} */ s, i) => (s.nodes || []).forEach((/** @type {number} */ n) => r(`scenes[${i}]`, 'nodes', n)));
  r('scene', 'scenes', j.scene);
  (j.nodes || []).forEach((/** @type {any} */ n, i) => {
    (n.children || []).forEach((/** @type {number} */ c) => r(`nodes[${i}].children`, 'nodes', c));
    r(`nodes[${i}].mesh`, 'meshes', n.mesh); r(`nodes[${i}].skin`, 'skins', n.skin); r(`nodes[${i}].camera`, 'cameras', n.camera);
  });
  (j.meshes || []).forEach((/** @type {any} */ m, i) => (m.primitives || []).forEach((/** @type {any} */ p, k) => {
    const from = `meshes[${i}].primitives[${k}]`;
    Object.entries(p.attributes || {}).forEach(([a, idx]) => r(`${from}.${a}`, 'accessors', idx));
    r(`${from}.indices`, 'accessors', p.indices); r(`${from}.material`, 'materials', p.material);
    (p.targets || []).forEach((/** @type {any} */ t) => Object.values(t).forEach((idx) => r(`${from}.targets`, 'accessors', idx)));
  }));
  (j.materials || []).forEach((/** @type {any} */ m, i) => {
    const from = `materials[${i}]`;
    const p = m.pbrMetallicRoughness || {};
    tex(`${from}.baseColorTexture`, p.baseColorTexture); tex(`${from}.metallicRoughnessTexture`, p.metallicRoughnessTexture);
    tex(`${from}.normalTexture`, m.normalTexture); tex(`${from}.occlusionTexture`, m.occlusionTexture); tex(`${from}.emissiveTexture`, m.emissiveTexture);
    for (const [ext, val] of Object.entries(m.extensions || {})) {
      for (const [k, v] of Object.entries(/** @type {any} */ (val) || {})) if (v && typeof v === 'object' && 'index' in v) tex(`${from}.${ext}.${k}`, v);
    }
  });
  (j.textures || []).forEach((/** @type {any} */ t, i) => {
    r(`textures[${i}].source`, 'images', t.source); r(`textures[${i}].sampler`, 'samplers', t.sampler);
    for (const [ext, v] of Object.entries(t.extensions || {})) r(`textures[${i}].${ext}`, 'images', /** @type {any} */ (v)?.source);
  });
  (j.images || []).forEach((/** @type {any} */ im, i) => r(`images[${i}].bufferView`, 'bufferViews', im.bufferView));
  (j.accessors || []).forEach((/** @type {any} */ a, i) => {
    r(`accessors[${i}].bufferView`, 'bufferViews', a.bufferView);
    if (a.sparse) { r(`accessors[${i}].sparse.indices`, 'bufferViews', a.sparse.indices?.bufferView); r(`accessors[${i}].sparse.values`, 'bufferViews', a.sparse.values?.bufferView); }
  });
  (j.bufferViews || []).forEach((/** @type {any} */ b, i) => r(`bufferViews[${i}].buffer`, 'buffers', b.buffer));
  (j.skins || []).forEach((/** @type {any} */ s, i) => { (s.joints || []).forEach((/** @type {number} */ n) => r(`skins[${i}].joints`, 'nodes', n)); r(`skins[${i}].inverseBindMatrices`, 'accessors', s.inverseBindMatrices); });
  (j.animations || []).forEach((/** @type {any} */ a, i) => {
    (a.samplers || []).forEach((/** @type {any} */ s, k) => { r(`animations[${i}].samplers[${k}].input`, 'accessors', s.input); r(`animations[${i}].samplers[${k}].output`, 'accessors', s.output); });
    (a.channels || []).forEach((/** @type {any} */ ch, k) => { r(`animations[${i}].channels[${k}].sampler`, `animations[${i}].samplers`, ch.sampler); r(`animations[${i}].channels[${k}].target.node`, 'nodes', ch.target?.node); });
  });
  return refs;
}

/** @param {any} j @param {string} path */
function collectionSize(j, path) {
  const m = path.match(/^animations\[(\d+)\]\.samplers$/);
  if (m) return (j.animations?.[+m[1]]?.samplers || []).length;
  return (j[path] || []).length;
}

/** @param {import('../core/asset.mjs').Asset} asset */
export function inspectReferences(asset) {
  const c = new Collector();
  const j = asset.json;
  if (j.asset?.version !== '2.0') c.fail('ASSET_VERSION', 'estrutura', 'P0', `asset.version = ${JSON.stringify(j.asset?.version)}; esperado "2.0".`, { nature: 'ERRO_COMPROVADO' });
  else c.pass('ASSET_VERSION', 'estrutura', 'asset.version 2.0.');
  const refs = collectRefs(j);
  const bad = refs.filter(([, to, idx]) => !Number.isInteger(idx) || idx < 0 || idx >= collectionSize(j, to));
  if (bad.length) {
    c.fail('REFERENCES', 'estrutura', 'P0', `${bad.length} referência(s) inválida(s) entre objetos glTF.`, { nature: 'ERRO_COMPROVADO', evidence: { exemplos: bad.slice(0, 10).map(([f, t, i]) => `${f} → ${t}[${i}]`) } });
  } else c.pass('REFERENCES', 'estrutura', `${refs.length} referências entre objetos válidas.`);
  checkNodeGraph(j, c);
  return c.items;
}

/** @param {any} j @param {Collector} c */
function checkNodeGraph(j, c) {
  const nodes = j.nodes || [];
  const parents = new Array(nodes.length).fill(-1);
  const multi = [];
  nodes.forEach((/** @type {any} */ n, i) => (n.children || []).forEach((/** @type {number} */ ch) => {
    if (ch >= 0 && ch < nodes.length) { if (parents[ch] !== -1 || ch === i) multi.push(ch); parents[ch] = i; }
  }));
  let cycle = false;
  for (let i = 0; i < nodes.length && !cycle; i++) {
    let p = parents[i]; let steps = 0;
    while (p !== -1 && steps <= nodes.length) { if (p === i) { cycle = true; break; } p = parents[p]; steps++; }
    if (steps > nodes.length) cycle = true;
  }
  if (multi.length || cycle) c.fail('NODE_HIERARCHY', 'estrutura', 'P0', `Hierarquia de nodes inválida (${multi.length} node(s) com múltiplos pais${cycle ? ', ciclo detectado' : ''}).`, { nature: 'ERRO_COMPROVADO' });
  else c.pass('NODE_HIERARCHY', 'estrutura', `Hierarquia de ${nodes.length} nodes acíclica, um pai por node.`);
  const scenes = j.scenes || [];
  if (!scenes.length) c.warn('SCENES', 'estrutura', 'P1', 'Nenhuma cena declarada: carregadores podem não exibir nada.', { nature: 'ANOMALIA_PROVAVEL' });
  else if (j.scene === undefined && scenes.length > 1) c.warn('SCENES', 'estrutura', 'P3', `${scenes.length} cenas sem cena padrão.`, { nature: 'ANOMALIA_PROVAVEL' });
  else c.pass('SCENES', 'estrutura', `${scenes.length} cena(s); cena padrão ${j.scene ?? 0}.`);
  const roots = new Set(scenes.flatMap((/** @type {any} */ s) => s.nodes || []));
  const bad = [...roots].filter((r) => parents[/** @type {number} */ (r)] !== -1);
  if (bad.length) c.fail('SCENE_ROOTS', 'estrutura', 'P0', `${bad.length} raiz(es) de cena possuem pai.`, { nature: 'ERRO_COMPROVADO' });
}
