// @ts-check
// Blocos HTML reutilizáveis: escape, etiquetas, tabelas e gráficos SVG de barras (sem dependências externas).

/** @param {unknown} s */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] || ch);

/** @param {string} cls @param {string} text */
export const tag = (cls, text) => `<span class="tag ${esc(cls)}">${esc(text)}</span>`;

/** @param {number} b */
export function mb(b) {
  if (b === undefined || b === null) return '—';
  return b >= 1e6 ? `${(b / 1e6).toFixed(2)} MB` : `${(b / 1e3).toFixed(1)} kB`;
}

/** @param {string} p */
export const shortName = (p) => String(p).replace(/^.*[\\/](biblioteca-3d|premium-web-lab)[\\/]/i, '$1/').replace(/\\/g, '/');

/**
 * @param {string[]} headers @param {unknown[][]} rows rows já em HTML (cada célula é string HTML)
 * @param {{numeric?: number[], scroll?: boolean}} [opts]
 */
export function table(headers, rows, opts = {}) {
  const num = new Set(opts.numeric || []);
  const th = headers.map((h, i) => `<th${num.has(i) ? ' class="num"' : ''} scope="col">${esc(h)}</th>`).join('');
  const body = rows.map((r) => `<tr>${r.map((c, i) => `<td${num.has(i) ? ' class="num"' : ''}>${c ?? ''}</td>`).join('')}</tr>`).join('');
  const html = `<table><thead><tr>${th}</tr></thead><tbody>${body || `<tr><td colspan="${headers.length}">Nenhum item.</td></tr>`}</tbody></table>`;
  return opts.scroll ? `<div class="scroll">${html}</div>` : html;
}

/**
 * Barras horizontais empilhadas. series: [{nome, cor}], data: [{rotulo, valores:number[]}].
 * @param {{rotulo:string, valores:number[]}[]} data @param {{nome:string, cor:string}[]} series
 * @param {(v:number)=>string} fmt @param {string} title
 */
export function stackedBars(data, series, fmt, title) {
  const rowH = 26; const labelW = 300; const width = 960; const barW = width - labelW - 110;
  const max = Math.max(1, ...data.map((d) => d.valores.reduce((s, v) => s + v, 0)));
  const height = data.length * rowH + 10;
  const rows = data.map((d, i) => {
    let x = labelW;
    const y = i * rowH + 4;
    const total = d.valores.reduce((s, v) => s + v, 0);
    const rects = d.valores.map((v, k) => {
      const w = (v / max) * barW;
      const r = `<rect x="${x.toFixed(1)}" y="${y}" width="${Math.max(0, w).toFixed(1)}" height="${rowH - 8}" fill="${series[k].cor}"><title>${esc(series[k].nome)}: ${esc(fmt(v))}</title></rect>`;
      x += w;
      return r;
    }).join('');
    return `<text x="${labelW - 8}" y="${y + rowH / 2}" text-anchor="end">${esc(d.rotulo)}</text>${rects}<text x="${(x + 6).toFixed(1)}" y="${y + rowH / 2}">${esc(fmt(total))}</text>`;
  }).join('');
  const legend = series.length > 1 ? `<div class="legend">${series.map((s) => `<span><i style="background:${s.cor}"></i>${esc(s.nome)}</span>`).join('')}</div>` : '';
  return `<figure role="img" aria-label="${esc(title)}"><svg viewBox="0 0 ${width} ${height}" width="100%" preserveAspectRatio="xMinYMin meet">${rows}</svg>${legend}</figure>`;
}

/** Recomendações padrão por verificação (linguagem simples). */
export const RECOMMENDATIONS = {
  NORMAL_MAP_INVALID: 'Regenerar o normal map (bug de colorspace ao salvar a imagem procedural) e reexportar o GLB.',
  TEXTURE_ROLE_CONFLICT: 'A mesma imagem não pode servir de normal map e de mapa de dados: regenerar as texturas.',
  MR_ROUGHNESS_ZERO: 'Rugosidade zero deixa a peça espelhada: conferir a textura metallic-roughness e o roughnessFactor.',
  MATERIAL_COLOR: 'Cor perdida na exportação (nós procedurais não exportam): fazer bake da cor final na textura.',
  MATERIAL_ROUGHNESS: 'Rugosidade fora do esperado (nó MapRange não exporta): fazer bake ou ajustar a textura.',
  SHADING_FRAGMENTATION: 'Soldar vértices antes de suavizar e evitar EdgeSplit sobre malha decimada.',
  TANGENTS_INVALID: 'Recalcular tangentes (MikkTSpace) após corrigir a malha.',
  VERTEX_DUPLICATION: 'Soldar vértices: reduz tamanho e memória.',
  LICENSE_COMMERCIAL: 'Obter autorização comercial do titular antes de publicar.',
  BUDGET_maxFileBytes: 'Comprimir texturas (WebP/KTX2) e geometria (Meshopt).',
  KHRONOS_ACCESSOR_VECTOR3_NON_UNIT: 'Vetores não unitários (tangente/normal nula): recalcular após corrigir a malha.',
};
