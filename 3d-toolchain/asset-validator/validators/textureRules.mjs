// @ts-check
// Regras por papel de textura. Diferencia erro comprovado, anomalia provável e escolha válida.
import { NATURE } from '../core/result.mjs';

/**
 * @typedef {import('../core/result.mjs').Collector} Collector
 * @typedef {{index:number, name:string, mime:string, stats:any, usages:import('./textureUsage.mjs').Usage[]}} TexRecord
 */

/** @param {TexRecord} t */
const label = (t) => `imagem[${t.index}] ${t.name}`;
/** @param {TexRecord} t @param {string} role */
const usersOf = (t, role) => [...new Set(t.usages.filter((u) => u.role === role).map((u) => u.material))];
/** @param {number[]} v */
const rgb = (v) => `(${v.map((x) => Math.round(x)).join(', ')})`;

/** @param {TexRecord} t @param {any} tr @param {Collector} c */
export function normalRules(t, tr, c) {
  const s = t.stats; const n = s.normal;
  const target = `${label(t)} → ${usersOf(t, 'normal').join(', ')}`;
  const means = s.porCanal.slice(0, 3).map((/** @type {any} */ x) => x.mean);
  const evidence = { mediaRGB: means, invalidosPct: n.invalidPct, comprimentoMedio: n.meanLength, vetorMedio: n.meanVector, pretosPct: s.blackPct };
  if (n.invalidPct >= tr.normal.invalidFailPct) {
    c.fail('NORMAL_MAP_INVALID', 'texturas', 'P0', `Normal map inválido: ${n.invalidPct}% dos pixels decodificam vetores com z ≤ 0 ou comprimento fora de [${tr.normal.minLength}, ${tr.normal.maxLength}] (média RGB ${rgb(means)}).`, { nature: NATURE.ERRO, target, evidence });
  } else if (n.invalidPct >= tr.normal.invalidWarnPct) {
    c.warn('NORMAL_MAP_INVALID', 'texturas', 'P1', `Normal map com ${n.invalidPct}% de pixels inválidos.`, { nature: NATURE.ANOMALIA, target, evidence });
  } else if (s.maxStdev < tr.uniformStdev) {
    const flat = Math.abs(means[0] - 128) <= tr.normal.flatTolerance && Math.abs(means[1] - 128) <= tr.normal.flatTolerance && means[2] >= 255 - tr.normal.flatTolerance;
    c.pass('NORMAL_MAP_VALID', 'texturas', flat ? `Normal map plano uniforme ${rgb(means)}: válido (sem relevo; pode ser omitido).` : `Normal map uniforme inclinado ${rgb(means)}: vetores válidos.`, { nature: NATURE.VALIDO, target, evidence });
  } else c.pass('NORMAL_MAP_VALID', 'texturas', `Normal map com vetores válidos (${n.invalidPct}% inválidos).`, { target, evidence });
  if (tr.lossyNormalMime.includes(t.mime)) {
    c.warn('NORMAL_MAP_LOSSY', 'texturas', 'P3', `Normal map em ${t.mime}: compressão com perdas gera artefatos de bloco nas normais.`, { nature: NATURE.ANOMALIA, target, recommendation: 'Usar PNG ou KTX2 UASTC para normal maps.' });
  }
  c.notVerified('NORMAL_MAP_CONVENTION', 'texturas', 'Convenção do canal verde (OpenGL × DirectX) não é determinável apenas pelos pixels.', { target, nature: NATURE.INFO });
}

/** @param {TexRecord} t @param {any} tr @param {Collector} c @param {any} json */
export function metallicRoughnessRules(t, tr, c, json) {
  const s = t.stats; const ch = s.porCanal;
  if (ch.length < 3) { c.fail('MR_CHANNELS', 'texturas', 'P1', `${label(t)}: metallic-roughness com ${ch.length} canal(is); são necessários G e B.`, { nature: NATURE.ERRO }); return; }
  for (const u of t.usages.filter((x) => x.role === 'metallicRoughness')) {
    const p = json.materials[u.materialIndex].pbrMetallicRoughness || {};
    const rf = p.roughnessFactor ?? 1; const mf = p.metallicFactor ?? 1;
    const rough = { media: +(rf * ch[1].mean / 255).toFixed(4), min: +(rf * ch[1].min / 255).toFixed(4), max: +(rf * ch[1].max / 255).toFixed(4) };
    const metal = { media: +(mf * ch[2].mean / 255).toFixed(4), min: +(mf * ch[2].min / 255).toFixed(4), max: +(mf * ch[2].max / 255).toFixed(4) };
    const target = `${label(t)} → ${u.material}`;
    const evidence = { rugosidadeEfetiva: rough, metalicidadeEfetiva: metal, fatores: { roughnessFactor: rf, metallicFactor: mf }, imagemTodaPreta: s.blackPct >= 99.99 };
    if (rough.max <= tr.metallicRoughness.roughnessZeroMax) {
      c.warn('MR_ROUGHNESS_ZERO', 'texturas', 'P1', `Rugosidade efetiva ≈ 0 em 100% dos pixels (espelho perfeito; máx ${rough.max}).${evidence.imagemTodaPreta ? ' A imagem inteira é preta.' : ''}`, { nature: NATURE.ANOMALIA, target, evidence });
    } else c.pass('MR_ROUGHNESS', 'texturas', `Rugosidade efetiva média ${rough.media} (faixa ${rough.min}–${rough.max}).`, { target, evidence });
    if (ch[2].stdev < tr.uniformStdev && (ch[2].mean <= 2 || ch[2].mean >= 253)) {
      c.pass('MR_METALLIC_UNIFORM', 'texturas', `Metalicidade uniforme ${metal.media} (${metal.media < 0.5 ? 'dielétrico' : 'metal'}): escolha válida.`, { nature: NATURE.VALIDO, target });
    }
  }
}

/** @param {TexRecord} t @param {any} tr @param {Collector} c */
export function occlusionRules(t, tr, c) {
  const r = t.stats.porCanal[0];
  const target = `${label(t)} → ${usersOf(t, 'occlusion').join(', ')}`;
  if (r.stdev < tr.uniformStdev && r.mean >= 253) c.pass('AO_UNIFORM_WHITE', 'texturas', 'Oclusão uniforme branca (sem oclusão): válida.', { nature: NATURE.VALIDO, target });
  else if (r.max <= tr.blackPixelMax || t.stats.blackPct >= tr.occlusion.blackPctWarn) {
    c.warn('AO_BLACK', 'texturas', 'P1', 'Oclusão praticamente preta: superfície toda ocluída (escurece a iluminação ambiente).', { nature: NATURE.ANOMALIA, target, evidence: { mediaR: r.mean, maxR: r.max } });
  } else c.pass('AO_RANGE', 'texturas', `Oclusão média ${(r.mean / 255).toFixed(3)}.`, { target });
}

/** @param {TexRecord} t @param {any} tr @param {Collector} c @param {any} json */
export function baseColorRules(t, tr, c, json) {
  const s = t.stats;
  const target = `${label(t)} → ${usersOf(t, 'baseColor').join(', ')}`;
  const means = s.porCanal.slice(0, 3).map((/** @type {any} */ x) => x.mean);
  if (s.blackPct >= tr.baseColor.blackPctWarn) {
    c.warn('BASECOLOR_BLACK', 'texturas', 'P1', `Base color praticamente preta (${s.blackPct}% dos pixels ≤ ${tr.blackPixelMax}): albedo zero não ocorre em materiais reais.`, { nature: NATURE.ANOMALIA, target, evidence: { mediaRGB: means } });
  } else if (s.whitePct >= tr.baseColor.whitePctWarn) {
    c.warn('BASECOLOR_WHITE', 'texturas', 'P3', `Base color praticamente branca (${s.whitePct}% ≥ ${tr.whitePixelMin}): confirmar intenção (cor esperada pode ter sido perdida na exportação).`, { nature: NATURE.ANOMALIA, target, evidence: { mediaRGB: means } });
  } else if (s.maxStdev < tr.uniformStdev) {
    c.pass('BASECOLOR_UNIFORM', 'texturas', `Base color uniforme ${rgb(means)}: escolha válida.`, { nature: NATURE.VALIDO, target, recommendation: 'Substituir por baseColorFactor economiza a textura.' });
  } else c.pass('BASECOLOR_CONTENT', 'texturas', `Base color com variação (entropia ${s.entropy}).`, { target });
  for (const u of t.usages.filter((x) => x.role === 'baseColor')) {
    const m = json.materials[u.materialIndex];
    const mode = m.alphaMode || 'OPAQUE';
    const factorA = (m.pbrMetallicRoughness?.baseColorFactor || [1, 1, 1, 1])[3];
    const opaque = !s.alpha.present || s.alpha.transparentPct === 0;
    if (mode !== 'OPAQUE' && opaque && factorA >= 1) {
      c.warn('ALPHA_UNNEEDED', 'texturas', 'P2', `Material ${u.material} em alphaMode ${mode}, mas a textura e o fator são totalmente opacos (transparência involuntária: custo de ordenação/blending).`, { nature: NATURE.ANOMALIA, target });
    } else if (mode === 'OPAQUE' && s.alpha.present && s.alpha.transparentPct > 0) {
      c.pass('ALPHA_IGNORED', 'texturas', `Canal alpha com ${s.alpha.transparentPct}% transparente é ignorado (alphaMode OPAQUE).`, { nature: NATURE.INFO, target });
    }
  }
}

/** @param {TexRecord} t @param {any} tr @param {Collector} c @param {any} profile */
export function resolutionRules(t, tr, c, profile) {
  const s = t.stats; const dim = Math.max(s.width, s.height);
  if (profile && dim > profile.maxTextureDim) {
    c.warn('TEXTURE_RESOLUTION', 'texturas', 'P2', `${label(t)} ${s.width}×${s.height} acima do máximo do perfil ${profile.name} (${profile.maxTextureDim}).`, { nature: NATURE.ANOMALIA });
  }
  if (s.maxStdev < tr.uniformStdev && dim > tr.resolution.uniformMaxUsefulDim) {
    c.warn('TEXTURE_UNIFORM_OVERSIZED', 'texturas', 'P3', `${label(t)} é uniforme mas ocupa ${s.width}×${s.height}: resolução desnecessária.`, { nature: NATURE.VALIDO, recommendation: 'Usar fator do material ou textura 1×1.' });
  }
  const pot = (/** @type {number} */ v) => (v & (v - 1)) === 0;
  if (!pot(s.width) || !pot(s.height)) c.warn('TEXTURE_NPOT', 'texturas', 'P3', `${label(t)} ${s.width}×${s.height} não é potência de dois (mipmaps/KTX2).`, { nature: NATURE.ANOMALIA });
}
