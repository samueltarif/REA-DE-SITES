// @ts-check
// Extensões usadas/obrigatórias: suporte do carregador, decodificadores exigidos e suporte do runtime do projeto.
import { Collector } from '../core/result.mjs';

/**
 * @param {import('../core/asset.mjs').Asset} asset
 * @param {any} cfg
 */
export function inspectExtensions(asset, cfg) {
  const c = new Collector();
  const j = asset.json;
  const rules = cfg.rules.extensions;
  const supported = new Set(rules.supported);
  const used = new Set(j.extensionsUsed || []);
  const required = new Set(j.extensionsRequired || []);
  const declaredInFile = findDeclaredInObjects(j);

  const notInUsed = [...required, ...declaredInFile].filter((e) => !used.has(e));
  if (notInUsed.length) c.fail('EXT_DECLARATION', 'compatibilidade', 'P1', `Extensões presentes/obrigatórias ausentes de extensionsUsed: ${[...new Set(notInUsed)].join(', ')}.`, { nature: 'ERRO_COMPROVADO' });

  const unsupportedRequired = [...required].filter((e) => !supported.has(e));
  const unsupportedUsed = [...used].filter((e) => !supported.has(e) && !required.has(e));
  if (unsupportedRequired.length) {
    c.fail('EXT_REQUIRED_UNSUPPORTED', 'compatibilidade', 'P0', `Extensão obrigatória não suportada pelo carregador web: ${unsupportedRequired.join(', ')} (o arquivo não carrega).`, { nature: 'ERRO_COMPROVADO' });
  }
  if (unsupportedUsed.length) {
    c.warn('EXT_USED_UNSUPPORTED', 'compatibilidade', 'P2', `Extensão opcional ignorada pelo carregador web: ${unsupportedUsed.join(', ')}.`, { nature: 'ANOMALIA_PROVAVEL' });
  }
  if (!unsupportedRequired.length && !unsupportedUsed.length) {
    c.pass('EXT_SUPPORT', 'compatibilidade', used.size ? `Extensões suportadas: ${[...used].join(', ')}.` : 'Nenhuma extensão usada.');
  }

  for (const [ext, decoder] of Object.entries(rules.decoderRequired)) {
    if (!used.has(ext)) continue;
    const runtime = cfg.runtimeSupport?.[ext];
    if (runtime === false) {
      c.fail('EXT_RUNTIME_DECODER', 'compatibilidade', required.has(ext) ? 'P0' : 'P1', `${ext} exige ${decoder}, que o runtime do projeto não configura (runtimeSupport).`, { nature: 'ERRO_COMPROVADO' });
    } else if (runtime === true) c.pass('EXT_RUNTIME_DECODER', 'compatibilidade', `${ext}: ${decoder} disponível no runtime do projeto.`);
    else c.notVerified('EXT_RUNTIME_DECODER', 'compatibilidade', `${ext} exige ${decoder}; suporte do runtime não declarado na configuração.`);
  }
  return c.items;
}

/** Extensões efetivamente presentes em objetos (materiais, texturas, primitivas, nodes, bufferViews). @param {any} j */
function findDeclaredInObjects(j) {
  const found = new Set();
  /** @param {any} obj */
  const visit = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) { obj.forEach(visit); return; }
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'extensions' && v && typeof v === 'object') Object.keys(v).forEach((e) => found.add(e));
      if (k !== 'extras') visit(v);
    }
  };
  for (const key of ['materials', 'textures', 'meshes', 'nodes', 'bufferViews', 'scenes', 'images', 'samplers', 'animations']) visit(j[key]);
  return [...found];
}
