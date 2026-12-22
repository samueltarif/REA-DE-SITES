// @ts-check
// Manifesto de montagem (opcional): componentes obrigatórios, eixos, repouso, offsets, materiais, câmeras e fluidos.
// Verificação estrutural apenas: colisões e funcionamento mecânico ficam NOT_VERIFIED.
import { Collector, NATURE } from '../core/result.mjs';

const REQUIRED_FIELDS = ['id', 'node', 'axis', 'explodeOffset'];

/** @param {any} json @param {any} manifest */
export function validateAssembly(json, manifest) {
  const c = new Collector();
  const asm = manifest?.assembly;
  if (!asm) {
    c.skip('ASSEMBLY', 'animacoes', 'Sem manifesto de montagem: modelo tratado como estático (não exigido).');
    return c.items;
  }
  const nodes = json.nodes || [];
  /** @type {Map<string, number>} */
  const byName = new Map(nodes.map((/** @type {any} */ n, /** @type {number} */ i) => [n.name, i]));
  const comps = asm.components || [];
  if (!comps.length) c.fail('ASSEMBLY_MANIFEST_INCOMPLETE', 'animacoes', 'P1', 'Manifesto de montagem sem componentes.', { nature: NATURE.ERRO });
  comps.forEach((/** @type {any} */ comp, i) => {
    const id = comp.id || `componente[${i}]`;
    const missing = REQUIRED_FIELDS.filter((f) => comp[f] === undefined);
    if (missing.length) c.fail('ASSEMBLY_MANIFEST_INCOMPLETE', 'animacoes', 'P1', `${id}: manifesto sem ${missing.join(', ')}.`, { nature: NATURE.ERRO, target: id });
    if (comp.node === undefined) return;
    const ni = byName.get(comp.node);
    if (ni === undefined) { c.fail('ASSEMBLY_COMPONENT_MISSING', 'animacoes', 'P1', `${id}: node "${comp.node}" previsto no manifesto não existe no GLB.`, { nature: NATURE.ERRO, target: id }); return; }
    const node = nodes[ni];
    const meshes = collectMeshes(json, ni);
    if (!meshes.length) c.warn('ASSEMBLY_COMPONENT_EMPTY', 'animacoes', 'P1', `${id}: node "${comp.node}" não contém malha.`, { nature: NATURE.ANOMALIA, target: id });
    if (comp.axis) {
      const len = Math.hypot(...comp.axis);
      if (Math.abs(len - 1) > 1e-3) c.warn('ASSEMBLY_AXIS', 'animacoes', 'P2', `${id}: eixo de movimento não normalizado (|eixo| = ${len.toFixed(4)}).`, { nature: NATURE.ERRO, target: id });
    }
    if (comp.rest?.translation) {
      const t = node.translation || [0, 0, 0];
      const d = Math.hypot(...t.map((/** @type {number} */ v, /** @type {number} */ k) => v - comp.rest.translation[k]));
      if (d > (asm.restTolerance ?? 1e-4)) c.warn('ASSEMBLY_REST', 'animacoes', 'P2', `${id}: posição de repouso diverge do manifesto em ${d.toExponential(3)}.`, { nature: NATURE.ERRO, target: id, evidence: { glb: t, manifesto: comp.rest.translation } });
    }
    if (comp.material) {
      const mats = new Set(meshes.flatMap((mi) => json.meshes[mi].primitives.map((/** @type {any} */ p) => json.materials?.[p.material]?.name)));
      if (!mats.has(comp.material)) c.warn('ASSEMBLY_MATERIAL', 'animacoes', 'P2', `${id}: material "${comp.material}" não usado pelo componente (usa: ${[...mats].join(', ') || 'nenhum'}).`, { nature: NATURE.ERRO, target: id });
    }
    if (!missing.length) c.pass('ASSEMBLY_COMPONENT', 'animacoes', `${id}: node "${comp.node}" presente e independente.`, { target: id });
  });
  (asm.cameras || []).forEach((/** @type {any} */ cam, i) => {
    const ok = Array.isArray(cam.position) && Array.isArray(cam.target) && [...cam.position, ...cam.target].every(Number.isFinite) && Math.hypot(...cam.position.map((/** @type {number} */ v, /** @type {number} */ k) => v - cam.target[k])) > 0;
    if (!ok) c.fail('ASSEMBLY_CAMERA', 'animacoes', 'P2', `Câmera ${cam.id || i}: posição/alvo inválidos.`, { nature: NATURE.ERRO });
  });
  (asm.fluidPaths || []).forEach((/** @type {any} */ f, i) => {
    if (!Array.isArray(f.points) || f.points.length < 2) c.fail('ASSEMBLY_FLUID_PATH', 'animacoes', 'P2', `Caminho de fluido ${f.id || i}: menos de 2 pontos.`, { nature: NATURE.ERRO });
  });
  c.notVerified('ASSEMBLY_DYNAMICS', 'animacoes', 'Colisões, folgas e funcionamento mecânico não são verificáveis por análise estrutural (testes dinâmicos em missão posterior).', { nature: NATURE.INFO });
  return c.items;
}

/** @param {any} json @param {number} root @returns {number[]} */
function collectMeshes(json, root) {
  /** @type {number[]} */
  const out = [];
  const stack = [root];
  const seen = new Set();
  while (stack.length) {
    const i = /** @type {number} */ (stack.pop());
    if (seen.has(i)) continue;
    seen.add(i);
    const n = json.nodes[i];
    if (!n) continue;
    if (n.mesh !== undefined) out.push(n.mesh);
    stack.push(...(n.children || []));
  }
  return out;
}
