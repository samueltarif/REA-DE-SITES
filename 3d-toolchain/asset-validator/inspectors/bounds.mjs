// @ts-check
// Limites e alinhamento de buffers, bufferViews e accessors (sem decodificar valores).
import { Collector } from '../core/result.mjs';
import { COMPONENT_SIZE, elementSize } from '../core/accessors.mjs';

/** @param {import('../core/asset.mjs').Asset} asset */
export function inspectBounds(asset) {
  const c = new Collector();
  const j = asset.json;
  const buffers = j.buffers || [];
  const missing = [];
  buffers.forEach((/** @type {any} */ b, i) => {
    const data = asset.buffer(i);
    if (!data) missing.push(i);
    else if (data.length < b.byteLength) missing.push(i);
  });
  if (missing.length) {
    c.fail('BUFFERS', 'estrutura', 'P0', `Buffer(s) ausente(s) ou menores que o declarado: ${missing.join(', ')}.`, { nature: 'ERRO_COMPROVADO' });
  } else c.pass('BUFFERS', 'estrutura', `${buffers.length} buffer(s) disponível(is) com o tamanho declarado.`);

  const viewErrors = [];
  const meshoptViews = [];
  (j.bufferViews || []).forEach((/** @type {any} */ v, i) => {
    const b = buffers[v.buffer];
    if (!b) return;
    if (v.extensions?.EXT_meshopt_compression) meshoptViews.push(i);
    const end = (v.byteOffset || 0) + v.byteLength;
    if (end > b.byteLength) viewErrors.push(`bufferViews[${i}] termina em ${end} > buffer ${b.byteLength}`);
    if (v.byteStride !== undefined && (v.byteStride < 4 || v.byteStride > 252 || v.byteStride % 4)) viewErrors.push(`bufferViews[${i}].byteStride ${v.byteStride} inválido`);
  });
  if (viewErrors.length) c.fail('BUFFER_VIEWS', 'estrutura', 'P0', `${viewErrors.length} bufferView(s) fora dos limites.`, { nature: 'ERRO_COMPROVADO', evidence: { exemplos: viewErrors.slice(0, 10) } });
  else c.pass('BUFFER_VIEWS', 'estrutura', `${(j.bufferViews || []).length} bufferViews dentro dos limites.`);
  if (meshoptViews.length) c.notVerified('MESHOPT_DATA', 'estrutura', `${meshoptViews.length} bufferView(s) comprimidos com EXT_meshopt_compression: conteúdo não decodificado por este validador.`);

  const accErrors = [];
  const misaligned = [];
  (j.accessors || []).forEach((/** @type {any} */ a, i) => {
    if (a.bufferView === undefined) return;
    const v = j.bufferViews?.[a.bufferView];
    if (!v) return;
    const es = elementSize(a);
    const cs = COMPONENT_SIZE[/** @type {keyof COMPONENT_SIZE} */ (a.componentType)];
    if (!es) { accErrors.push(`accessors[${i}] type/componentType inválido`); return; }
    const stride = v.byteStride || es;
    if (v.byteStride && v.byteStride < es) accErrors.push(`accessors[${i}] elemento ${es} B > stride ${v.byteStride}`);
    const need = (a.byteOffset || 0) + (a.count > 0 ? stride * (a.count - 1) + es : 0);
    if (need > v.byteLength) accErrors.push(`accessors[${i}] precisa de ${need} B, bufferView tem ${v.byteLength}`);
    if (((a.byteOffset || 0) + (v.byteOffset || 0)) % cs) misaligned.push(i);
  });
  if (accErrors.length) c.fail('ACCESSORS', 'estrutura', 'P0', `${accErrors.length} accessor(s) ultrapassam seu bufferView.`, { nature: 'ERRO_COMPROVADO', evidence: { exemplos: accErrors.slice(0, 10) } });
  else c.pass('ACCESSORS', 'estrutura', `${(j.accessors || []).length} accessors dentro dos limites.`);
  if (misaligned.length) c.fail('ACCESSOR_ALIGNMENT', 'estrutura', 'P1', `${misaligned.length} accessor(s) com byteOffset não múltiplo do componente.`, { nature: 'ERRO_COMPROVADO', evidence: { accessors: misaligned.slice(0, 20) } });
  else c.pass('ACCESSOR_ALIGNMENT', 'estrutura', 'Offsets de accessors alinhados ao tamanho do componente.');
  return c.items;
}
