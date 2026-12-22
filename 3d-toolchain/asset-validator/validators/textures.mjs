// @ts-check
// Validação de texturas: extrai cada imagem, decodifica, mede pixels e aplica regras por papel real.
import { Collector, NATURE } from '../core/result.mjs';
import { sha256 } from '../core/files.mjs';
import { imageHeader, decodeImage } from '../inspectors/imageDecode.mjs';
import { computeStats } from '../inspectors/textureStats.mjs';
import { mapTextureUsage, DATA_ROLES } from './textureUsage.mjs';
import { normalRules, metallicRoughnessRules, occlusionRules, baseColorRules, resolutionRules } from './textureRules.mjs';

/**
 * @param {import('../core/asset.mjs').Asset} asset
 * @param {any} cfg
 * @param {any} profile perfil de orçamento ativo
 */
export async function validateTextures(asset, cfg, profile) {
  const c = new Collector();
  const tr = cfg.rules.textures;
  const json = asset.json;
  const images = json.images || [];
  const { byImage, orphanSlots } = mapTextureUsage(json);
  /** @type {any[]} */
  const records = [];
  for (const u of orphanSlots) {
    c.fail('TEXTURE_NO_SOURCE', 'texturas', 'P1', `${u.material}.${u.slot} referencia a textura ${u.texture}, que não tem imagem.`, { nature: NATURE.ERRO, target: u.material });
  }
  if (!images.length) {
    c.skip('TEXTURES', 'texturas', 'Asset sem imagens incorporadas ou externas.');
    return { checks: c.items, records };
  }
  for (let i = 0; i < images.length; i++) {
    const rec = await inspectImage(asset, i, byImage.get(i) || [], cfg, c);
    records.push(rec);
    if (!rec.stats) continue;
    const roles = new Set(rec.usages.map((/** @type {any} */ u) => u.role));
    if (roles.has('normal')) normalRules(rec, tr, c);
    if (roles.has('metallicRoughness')) metallicRoughnessRules(rec, tr, c, json);
    if (roles.has('occlusion')) occlusionRules(rec, tr, c);
    if (roles.has('baseColor')) baseColorRules(rec, tr, c, json);
    resolutionRules(rec, tr, c, profile);
  }
  crossImageRules(records, c);
  return { checks: c.items, records };
}

/**
 * @param {import('../core/asset.mjs').Asset} asset @param {number} i @param {any[]} usages @param {any} cfg @param {Collector} c
 */
async function inspectImage(asset, i, usages, cfg, c) {
  const img = asset.json.images[i];
  const name = img.name || img.uri || `image${i}`;
  const { data, external, uri } = asset.imageBytes(i);
  /** @type {any} */
  const rec = { index: i, name, usages, external, uri, mimeDeclared: img.mimeType, mime: null, bytes: data ? data.length : 0, sha256: data ? sha256(data) : null, stats: null, decode: null };
  const target = `imagem[${i}] ${name}`;
  if (!usages.length) c.warn('IMAGE_UNUSED', 'texturas', 'P3', `${target} não é usada por nenhum material (peso morto).`, { nature: NATURE.ANOMALIA, target });
  if (!data) {
    if (uri && /^[a-z]+:\/\//i.test(uri)) c.notVerified('TEXTURE_REMOTE', 'texturas', `${target}: URI remota não acessada (${uri}).`, { target });
    else c.fail('TEXTURE_MISSING', 'texturas', 'P1', `${target}: dados da imagem ausentes${uri ? ` (${uri} não encontrado)` : ''}.`, { nature: NATURE.ERRO, target });
    return rec;
  }
  const head = imageHeader(data);
  rec.mime = head.mime; rec.header = head;
  if (img.mimeType && head.mime !== 'desconhecido' && img.mimeType !== head.mime) {
    c.warn('TEXTURE_MIME', 'texturas', 'P2', `${target}: mimeType declarado ${img.mimeType}, conteúdo ${head.mime}.`, { nature: NATURE.ERRO, target });
  }
  const decoded = /** @type {any} */ (await decodeImage(data, cfg));
  if (!decoded.ok) {
    rec.decode = decoded.error;
    if (decoded.unsupported) c.notVerified('TEXTURE_DECODE', 'texturas', `${target}: pixels não analisados (${decoded.error}).`, { target });
    else c.fail('TEXTURE_CORRUPT', 'texturas', 'P0', `${target}: arquivo de imagem corrompido (${decoded.error}).`, { nature: NATURE.ERRO, target });
    return rec;
  }
  if (!decoded.width || !decoded.height) {
    c.fail('TEXTURE_EMPTY', 'texturas', 'P0', `${target}: imagem vazia (0 pixels).`, { nature: NATURE.ERRO, target });
    return rec;
  }
  const tr = cfg.rules.textures;
  const isNormal = usages.some((u) => u.role === 'normal');
  rec.decode = decoded.decoder;
  rec.stats = computeStats(decoded, { blackMax: tr.blackPixelMax, whiteMin: tr.whitePixelMin, opaqueMin: tr.alpha.opaqueMin, normal: isNormal ? tr.normal : undefined });
  rec.bitDepth = head.bitDepth;
  return rec;
}

/** Duplicações e conflitos de papel entre imagens com pixels idênticos. @param {any[]} records @param {Collector} c */
function crossImageRules(records, c) {
  /** @type {Map<string, any[]>} */
  const groups = new Map();
  for (const r of records) if (r.stats) { const k = r.stats.pixelHash; if (!groups.has(k)) groups.set(k, []); /** @type {any[]} */ (groups.get(k)).push(r); }
  let dupGroups = 0;
  for (const g of groups.values()) {
    const roles = new Set(g.flatMap((r) => r.usages.map((/** @type {any} */ u) => u.role)));
    // Uma única imagem também pode ser ligada a papéis incompatíveis (ex.: cor e normal map).
    if (g.length < 2 && roles.size < 2) continue;
    if (g.length > 1) dupGroups++;
    const names = g.map((r) => `imagem[${r.index}] ${r.name}`);
    const incompatible = roles.has('normal') && [...roles].some((x) => x !== 'normal');
    // Imagens uniformes (placeholders 1×1, por exemplo) podem legitimamente servir a cor e dados.
    const uniform = g[0].stats.maxStdev < 1;
    const colorAndData = !uniform && [...roles].some((x) => !DATA_ROLES.has(x)) && [...roles].some((x) => DATA_ROLES.has(x) && x !== 'occlusion');
    if (incompatible || colorAndData) {
      c.fail('TEXTURE_ROLE_CONFLICT', 'texturas', 'P0', `${g.length > 1 ? `${g.length} imagens com pixels idênticos` : 'Uma mesma imagem'} usada(s) em papéis incompatíveis (${[...roles].join(', ')}): um normal map válido nunca é idêntico a um mapa de dados/cor.`, { nature: NATURE.ERRO, target: names.join('; '), evidence: { pixelHash: g[0].stats.pixelHash, papeis: [...roles] } });
    } else if (g.length > 1) {
      c.warn('TEXTURE_DUPLICATE', 'texturas', 'P2', `${g.length} imagens com pixels idênticos (${[...roles].join(', ') || 'sem uso'}): duplicação desnecessária.`, { nature: NATURE.ANOMALIA, target: names.join('; '), evidence: { pixelHash: g[0].stats.pixelHash, bytesDesperdicados: g.slice(1).reduce((s, r) => s + r.bytes, 0) } });
    }
  }
  if (!dupGroups && records.some((r) => r.stats)) c.pass('TEXTURE_DUPLICATE', 'texturas', 'Nenhuma imagem com pixels duplicados.');
}
