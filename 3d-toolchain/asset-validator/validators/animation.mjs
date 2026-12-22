// @ts-check
// Animações (canais, samplers, tempos, duração) e estrutura de nodes (nomes, escalas negativas, pivôs).
import { Collector, NATURE } from '../core/result.mjs';
import { readAccessor, AccessorError } from '../core/accessors.mjs';
import { traverseScene, det3 } from '../core/transforms.mjs';

const PATH_TYPES = { translation: 'VEC3', rotation: 'VEC4', scale: 'VEC3', weights: 'SCALAR' };

/** @param {import('../core/asset.mjs').Asset} asset */
export function validateAnimations(asset) {
  const c = new Collector();
  const j = asset.json;
  const anims = j.animations || [];
  /** @type {any[]} */
  const summary = [];
  if (!anims.length) {
    c.skip('ANIMATIONS', 'animacoes', 'Modelo estático: nenhuma animação (não é falha).');
    return { checks: c.items, animations: summary };
  }
  anims.forEach((/** @type {any} */ a, ai) => {
    const name = a.name || `animation${ai}`;
    /** @type {string[]} */
    const errors = [];
    let duration = 0;
    const targets = new Set();
    (a.channels || []).forEach((/** @type {any} */ ch, ci) => {
      const s = a.samplers?.[ch.sampler];
      const where = `${name}.channels[${ci}]`;
      if (!s) { errors.push(`${where}: sampler ${ch.sampler} inexistente`); return; }
      const path = ch.target?.path;
      if (!(path in PATH_TYPES)) errors.push(`${where}: path "${path}" inválido`);
      if (ch.target?.node === undefined || !j.nodes?.[ch.target.node]) errors.push(`${where}: node alvo ${ch.target?.node} inexistente`);
      const key = `${ch.target?.node}/${path}`;
      if (targets.has(key)) errors.push(`${where}: canal duplicado para ${key}`);
      targets.add(key);
      try {
        const input = readAccessor(asset, s.input);
        const output = readAccessor(asset, s.output);
        if (input.acc.type !== 'SCALAR' || input.acc.componentType !== 5126) errors.push(`${where}: input não é SCALAR float`);
        for (let i = 0; i < input.count; i++) {
          const v = input.data[i];
          if (v < 0 || (i && v <= input.data[i - 1])) { errors.push(`${where}: tempos não estritamente crescentes ou negativos (índice ${i})`); break; }
        }
        const expected = input.count * ((s.interpolation === 'CUBICSPLINE') ? 3 : 1);
        if (path !== 'weights' && output.count !== expected) errors.push(`${where}: output com ${output.count} chaves, esperado ${expected}`);
        if (path in PATH_TYPES && path !== 'weights' && output.acc.type !== PATH_TYPES[/** @type {keyof PATH_TYPES} */ (path)]) errors.push(`${where}: output ${output.acc.type} incompatível com ${path}`);
        if (path === 'rotation') checkQuaternions(output, where, errors);
        if (input.count) duration = Math.max(duration, input.data[input.count - 1]);
      } catch (e) {
        if (!(e instanceof AccessorError)) throw e;
        errors.push(`${where}: ${e.message}`);
      }
    });
    if (!(a.channels || []).length) errors.push(`${name}: animação sem canais`);
    summary.push({ nome: name, canais: (a.channels || []).length, samplers: (a.samplers || []).length, duracaoS: +duration.toFixed(4), erros: errors.length });
    if (errors.length) c.fail('ANIMATION_INTEGRITY', 'animacoes', 'P1', `Animação ${name}: ${errors.length} problema(s) de integridade.`, { nature: NATURE.ERRO, target: name, evidence: { exemplos: errors.slice(0, 10) } });
    else c.pass('ANIMATION_INTEGRITY', 'animacoes', `Animação ${name}: ${(a.channels || []).length} canais íntegros, duração ${duration.toFixed(3)} s.`, { target: name });
  });
  return { checks: c.items, animations: summary };
}

/** @param {any} output @param {string} where @param {string[]} errors */
function checkQuaternions(output, where, errors) {
  for (let i = 0; i < output.count; i++) {
    const q = output.data.subarray(i * 4, i * 4 + 4);
    if (Math.abs(Math.hypot(q[0], q[1], q[2], q[3]) - 1) > 0.01) { errors.push(`${where}: quaternion não unitário na chave ${i}`); return; }
  }
}

/** Estrutura de nodes relevante para montagem. @param {any} json */
export function nodeStructure(json) {
  const c = new Collector();
  const nodes = json.nodes || [];
  /** @type {Map<string, number[]>} */
  const names = new Map();
  nodes.forEach((/** @type {any} */ n, i) => { if (n.name) { if (!names.has(n.name)) names.set(n.name, []); /** @type {number[]} */ (names.get(n.name)).push(i); } });
  const dup = [...names.entries()].filter(([, v]) => v.length > 1);
  const unnamedMesh = nodes.filter((/** @type {any} */ n) => n.mesh !== undefined && !n.name).length;
  if (dup.length) c.warn('NODE_NAMES_DUPLICATE', 'animacoes', 'P2', `${dup.length} nome(s) de node duplicado(s): identificadores instáveis para animação/montagem.`, { nature: NATURE.ERRO, evidence: { nomes: dup.slice(0, 10).map(([k]) => k) } });
  else c.pass('NODE_NAMES', 'animacoes', `${names.size} nodes nomeados, sem duplicatas${unnamedMesh ? `; ${unnamedMesh} node(s) com malha sem nome` : ''}.`);
  /** @type {string[]} */
  const negative = [];
  /** @type {any[]} */
  const pivots = [];
  traverseScene(json, (i, world) => {
    if (det3(world) < 0) negative.push(nodes[i].name || `node${i}`);
    if (nodes[i].mesh !== undefined) pivots.push({ node: nodes[i].name || `node${i}`, origemMundo: [world[12], world[13], world[14]].map((v) => +v.toFixed(5)) });
  });
  if (negative.length) c.warn('NEGATIVE_SCALE', 'animacoes', 'P2', `${negative.length} node(s) com escala negativa (espelhado): inverte winding e normais.`, { nature: NATURE.ANOMALIA, evidence: { nodes: negative.slice(0, 10) } });
  return { checks: c.items, pivots };
}
