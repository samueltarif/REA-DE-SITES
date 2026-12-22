// @ts-check
// Licenças e metadados a partir do catálogo existente (somente leitura). Não constitui parecer jurídico.
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { Collector, NATURE } from '../core/result.mjs';
import { readJson, wsPath } from '../core/config.mjs';
import { sha256File } from '../core/files.mjs';

const META_FIELDS = ['id', 'licenca', 'classificacao_licenca', 'url_pagina', 'sha256', 'permissao_comercial', 'permissao_webgl_interativo', 'atribuicao_necessaria'];
const DISCLAIMER = 'Verificação documental do catálogo; não substitui análise jurídica.';

/** @type {Map<string, any[]>} */
const catalogCache = new Map();

/** @param {any} cfg @returns {any[]|null} */
export function loadCatalog(cfg) {
  const file = wsPath(cfg, cfg.catalog);
  if (catalogCache.has(file)) return catalogCache.get(file) ?? null;
  const data = existsSync(file) ? readJson(file) : null;
  const assets = data ? (Array.isArray(data) ? data : data.assets || []) : null;
  catalogCache.set(file, assets);
  return assets;
}

/** @param {string} p */
const norm = (p) => resolve(p).toLowerCase();

/**
 * @param {import('../core/asset.mjs').Asset} asset @param {any} cfg @param {any} profile @param {any} manifest
 */
export function validateLicense(asset, cfg, profile, manifest) {
  const c = new Collector();
  const catalog = loadCatalog(cfg);
  if (!catalog) {
    c.notVerified('LICENSE_CATALOG', 'licenciamento', `Catálogo ${cfg.catalog} indisponível.`);
    return { checks: c.items, license: null };
  }
  /** @type {{entry:any, via:string}[]} */
  const matches = [];
  for (const e of catalog) {
    if (e.sha256 && e.sha256 === asset.sha256) matches.push({ entry: e, via: 'sha256' });
    else if (asset.path && e.caminho_local && norm(wsPath(cfg, e.caminho_local)) === norm(asset.path)) matches.push({ entry: e, via: 'caminho' });
  }
  for (const id of manifest?.license?.catalogIds || []) {
    const e = catalog.find((x) => x.id === id);
    if (e) matches.push({ entry: e, via: 'derivado (manifesto)' });
    else c.warn('LICENSE_MANIFEST_ID', 'metadados', 'P2', `Manifesto cita o recurso de catálogo "${id}", que não existe.`, { nature: NATURE.ERRO });
  }
  const declared = manifest?.license?.declared;
  if (!matches.length && !declared) {
    const block = profile.commercial;
    const msg = 'Asset sem correspondência no catálogo (hash, caminho ou manifesto): licença e origem não verificadas.';
    if (block) c.fail('LICENSE_UNKNOWN', 'licenciamento', 'P1', `${msg} Bloqueado para uso comercial até catalogação.`, { nature: NATURE.ERRO, evidence: { bloqueioComercial: true, aviso: DISCLAIMER } });
    else c.notVerified('LICENSE_UNKNOWN', 'licenciamento', msg);
    return { checks: c.items, license: { correspondencias: [], classificacao: null, bloqueioComercial: block } };
  }
  const blocked = new Set(cfg.budgets.blockedLicenseClasses);
  /** @type {any[]} */
  const info = matches.map(({ entry, via }) => ({ id: entry.id, via, classificacao: entry.classificacao_licenca, licenca: entry.licenca, autor: entry.autor, fabricante: entry.fabricante, url: entry.url_pagina, atribuicao: entry.atribuicao_necessaria, permissaoComercial: entry.permissao_comercial, permissaoWebgl: entry.permissao_webgl_interativo }));
  if (declared) info.push({ id: '(manifesto)', via: 'declarado no manifesto', ...declared, classificacao: declared.classificacao });
  for (const { entry, via } of matches) {
    const missing = META_FIELDS.filter((f) => entry[f] === undefined || entry[f] === '');
    if (!entry.autor && !entry.fabricante) missing.push('autor/fabricante');
    if (missing.length) c.warn('METADATA_FIELDS', 'metadados', 'P3', `${entry.id}: campos de catálogo ausentes: ${missing.join(', ')}.`, { nature: NATURE.ERRO, target: entry.id });
    else c.pass('METADATA_FIELDS', 'metadados', `${entry.id}: identificação, autoria, origem, licença e hash catalogados.`, { target: entry.id });
    if (via === 'caminho' && entry.sha256 && entry.sha256 !== asset.sha256) {
      c.warn('METADATA_HASH', 'metadados', 'P1', `${entry.id}: arquivo diverge do hash catalogado (catálogo ${entry.sha256.slice(0, 12)}…, arquivo ${asset.sha256.slice(0, 12)}…).`, { nature: NATURE.ERRO, target: entry.id });
    } else if (via === 'sha256') c.pass('METADATA_HASH', 'metadados', `${entry.id}: hash do arquivo idêntico ao catalogado.`, { target: entry.id });
  }
  const classes = info.map((x) => x.classificacao).filter(Boolean);
  const restricted = classes.filter((x) => blocked.has(x));
  const commercialBlock = profile.commercial && (restricted.length > 0 || !classes.length);
  const evidence = { recursos: info, aviso: DISCLAIMER };
  if (restricted.length) {
    const msg = `Licença restrita (${[...new Set(restricted)].join(', ')}) em ${info.filter((x) => blocked.has(x.classificacao)).map((x) => x.id).join(', ')}.`;
    if (profile.commercial) c.fail('LICENSE_COMMERCIAL', 'licenciamento', 'P1', `${msg} Bloqueado para utilização comercial.`, { nature: NATURE.ERRO, evidence: { ...evidence, bloqueioComercial: true } });
    else c.warn('LICENSE_COMMERCIAL', 'licenciamento', 'P3', `${msg} Uso comercial exigirá autorização.`, { nature: NATURE.INFO, evidence });
  } else if (!classes.length) {
    if (profile.commercial) c.fail('LICENSE_COMMERCIAL', 'licenciamento', 'P1', 'Classificação de licença ausente: bloqueado para uso comercial.', { nature: NATURE.ERRO, evidence: { ...evidence, bloqueioComercial: true } });
    else c.notVerified('LICENSE_COMMERCIAL', 'licenciamento', 'Classificação de licença ausente no catálogo.');
  } else c.pass('LICENSE_COMMERCIAL', 'licenciamento', `Licença(s) ${[...new Set(classes)].join(', ')} sem restrição comercial catalogada.`, { evidence });
  if (info.some((x) => x.atribuicao === true)) c.pass('LICENSE_ATTRIBUTION', 'licenciamento', 'Atribuição obrigatória: incluir créditos na publicação.', { nature: NATURE.INFO, recommendation: 'Exibir créditos do autor conforme a licença.' });
  return { checks: c.items, license: { correspondencias: info, classificacao: [...new Set(classes)], bloqueioComercial: commercialBlock, aviso: DISCLAIMER } };
}

/** Divergências do catálogo inteiro (arquivo ausente, hash diferente, estado pendente). @param {any} cfg */
export function catalogDivergences(cfg) {
  const catalog = loadCatalog(cfg) || [];
  return catalog.map((e) => {
    const path = e.caminho_local ? wsPath(cfg, e.caminho_local) : '';
    const exists = !!path && existsSync(path);
    const isFile = exists && statSync(path).isFile();
    const hash = isFile && e.sha256 ? sha256File(path) : null;
    const issues = [];
    if (!exists) issues.push('arquivo local ausente');
    else if (!isFile) issues.push('caminho_local aponta para uma pasta: hash não verificável');
    if (hash && hash !== e.sha256) issues.push('hash diverge do catálogo');
    if (!e.classificacao_licenca) issues.push('sem classificação de licença');
    if (['BAIXADO', 'PENDENTE', '', undefined].includes(e.estado_validacao)) issues.push(`estado_validacao = ${e.estado_validacao || 'vazio'}`);
    if (!e.poligonos && /glb|gltf/i.test(e.formato || '')) issues.push('polígonos não preenchidos');
    return { id: e.id, formato: e.formato, classificacao: e.classificacao_licenca, arquivoExiste: exists, hashConfere: hash ? hash === e.sha256 : null, divergencias: issues };
  });
}
