// @ts-check
// Relatório HTML estático e autossuficiente (CSS e SVG embutidos, sem scripts nem recursos externos).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TOOL_ROOT } from '../core/config.mjs';
import { esc, tag, mb, shortName, table, stackedBars, RECOMMENDATIONS } from './htmlParts.mjs';

const CAT_LABEL = { estrutura: 'Estrutura', geometria: 'Geometria', materiais: 'Materiais', texturas: 'Texturas', animacoes: 'Animações/montagem', performance: 'Performance potencial', licenciamento: 'Licenciamento', metadados: 'Metadados', compatibilidade: 'Compatibilidade web' };
const SEV_LABEL = { P0: 'P0 — integridade crítica', P1: 'P1 — problema visual significativo', P2: 'P2 — desempenho/escalabilidade', P3: 'P3 — refinamento' };
const SIZE_SERIES = [{ k: 'texturas', nome: 'Texturas', cor: 'var(--c1)' }, { k: 'geometria', nome: 'Geometria', cor: 'var(--c2)' }, { k: 'animacao', nome: 'Animação', cor: 'var(--c3)' }, { k: 'auxiliares', nome: 'Dados auxiliares', cor: 'var(--c4)' }, { k: 'estruturaJsonEPadding', nome: 'JSON/estrutura', cor: 'var(--c5)' }];

/** @param {any} consolidated */
export function renderHtml(consolidated) {
  const css = readFileSync(join(TOOL_ROOT, 'reports', 'report.css'), 'utf8');
  const A = consolidated.assets;
  const body = [summary(consolidated), comparison(A), charts(A), findings(A), materialsTable(A), texturesTable(A), recommendations(A), method(consolidated)].join('\n');
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Relatório de qualidade de assets 3D</title><style>${css}</style></head><body>
<header><h1>Relatório de qualidade de assets 3D</h1><p>Perfil ${esc(consolidated.perfil)} · ${A.length} asset(s) · gerado em ${esc(new Date(consolidated.geradoEm).toLocaleString('pt-BR'))} · ${esc(consolidated.ferramenta?.nome)} ${esc(consolidated.ferramenta?.versao)}</p></header>
<main>${body}</main><footer>Validação técnica automática. A aprovação visual e artística continua sendo humana.</footer></body></html>`;
}

/** @param {any} c */
function summary(c) {
  const v = c.vereditos;
  const n = (/** @type {string} */ k) => v[k] || 0;
  const cards = [['Assets analisados', c.totalAssets], ['Aprovados tecnicamente', n('Aprovado tecnicamente')], ['Com ressalvas', n('Aprovado com ressalvas')], ['Reprovados', n('Reprovado')], ['Bloqueio comercial', n('Bloqueado para utilização comercial')], ['Validação incompleta', n('Validação incompleta')], ['Achados P0', c.achadosPorSeveridade.P0], ['Achados P1', c.achadosPorSeveridade.P1]];
  return `<section><h2>Resumo geral</h2><p class="lead">Cada modelo recebe um veredito técnico. "Reprovado" significa que há ao menos uma falha comprovada; avisos não reprovam. Nenhum veredito aqui substitui a aprovação visual humana.</p>
<div class="cards">${cards.map(([k, val]) => `<div class="card"><b>${esc(val)}</b><span>${esc(k)}</span></div>`).join('')}</div></section>`;
}

/** @param {any[]} A */
function comparison(A) {
  const cats = Object.keys(CAT_LABEL);
  const rows = A.map((r) => [
    `<b>${esc(shortName(r.arquivo))}</b>`, tag(r.veredito.codigo, r.veredito.rotulo),
    ...cats.map((k) => tag(r.categorias[k].status, r.categorias[k].status.replace('NOT_VERIFIED', 'N/V'))),
    esc(mb(r.bytes)), esc(r.performance?.triangulos?.toLocaleString('pt-BR') ?? '—'),
  ]);
  return `<section><h2>Comparação entre modelos</h2><p class="lead">Estado por categoria. N/V = não verificado (não conta como aprovado). Uma categoria aprovada não compensa falha em outra.</p>
${table(['Arquivo', 'Veredito', ...cats.map((k) => /** @type {any} */ (CAT_LABEL)[k]), 'Tamanho', 'Triângulos'], rows, { numeric: [cats.length + 2, cats.length + 3] })}</section>`;
}

/** @param {any[]} A */
function charts(A) {
  const withPerf = A.filter((r) => r.performance);
  const size = stackedBars(withPerf.map((r) => ({ rotulo: shortName(r.arquivo), valores: SIZE_SERIES.map((s) => r.performance.composicao[s.k] || 0) })), SIZE_SERIES, mb, 'Distribuição de tamanho por categoria');
  const mem = stackedBars(withPerf.map((r) => ({ rotulo: shortName(r.arquivo), valores: [r.performance.memoriaTexturasComMipmapsBytes, r.performance.memoriaGeometriaBytes] })), [{ nome: 'Texturas (com mipmaps)', cor: 'var(--c1)' }, { nome: 'Geometria', cor: 'var(--c2)' }], (v) => `${(v / 1048576).toFixed(1)} MiB`, 'Memória estimada');
  return `<section><h2>Tamanho e memória</h2><p class="lead">Valores <b>calculados</b> a partir do arquivo. FPS, tempo de carga e memória real de GPU só podem ser medidos em execução e não aparecem aqui.</p>
<h3>Composição do arquivo</h3>${size}<h3>Memória estimada descomprimida (GPU)</h3>${mem}</section>`;
}

/** @param {any[]} A */
function findings(A) {
  const all = A.flatMap((r) => r.verificacoes.filter((/** @type {any} */ c) => c.status === 'FAIL' || c.status === 'WARN').map((/** @type {any} */ c) => ({ ...c, arquivo: shortName(r.arquivo) })));
  const bySev = ['P0', 'P1', 'P2', 'P3'].map((s) => [`<span class="sev ${s}">${esc(/** @type {any} */ (SEV_LABEL)[s])}</span>`, ...['FAIL', 'WARN'].map((st) => String(all.filter((c) => c.severity === s && c.status === st).length))]);
  const byCat = Object.entries(CAT_LABEL).map(([k, l]) => [esc(l), ...['FAIL', 'WARN'].map((st) => String(all.filter((c) => c.category === k && c.status === st).length))]);
  const detail = A.map((r) => {
    const list = r.verificacoes.filter((/** @type {any} */ c) => c.status !== 'PASS' && c.status !== 'SKIPPED').sort((/** @type {any} */ a, /** @type {any} */ b) => (a.severity || 'P9').localeCompare(b.severity || 'P9'));
    const rows = list.map((/** @type {any} */ c) => [tag(c.status, c.status), `<span class="sev ${esc(c.severity || '')}">${esc(c.severity || '')}</span>`, esc(/** @type {any} */ (CAT_LABEL)[c.category]), `<code>${esc(c.id)}</code> ${esc(c.message)}`, esc(c.target || ''), esc((c.nature || '').replace(/_/g, ' ').toLowerCase())]);
    return `<details${r.veredito.codigo === 'REPROVADO' ? ' open' : ''}><summary>${esc(shortName(r.arquivo))} — ${esc(r.veredito.rotulo)} (${list.length} itens)</summary><div>${table(['Estado', 'Sev.', 'Categoria', 'Descrição', 'Afetado', 'Natureza'], rows, { scroll: true })}</div></details>`;
  }).join('');
  return `<section><h2>Problemas encontrados</h2><p class="lead">FAIL = falha comprovada; WARN = alerta. A natureza separa erro comprovado, anomalia provável e escolha válida.</p>
<div class="cards" style="grid-template-columns:1fr 1fr"><div>${table(['Severidade', 'Falhas', 'Alertas'], bySev, { numeric: [1, 2] })}</div><div>${table(['Categoria', 'Falhas', 'Alertas'], byCat, { numeric: [1, 2] })}</div></div>
<h3>Por arquivo</h3>${detail}</section>`;
}

/** @param {any[]} A */
function materialsTable(A) {
  const rows = A.flatMap((r) => (r.materiais || []).map((/** @type {any} */ m) => [esc(shortName(r.arquivo)), esc(m.name), `<span class="thumb" style="display:inline-block;width:18px;height:18px;background:${esc(m.baseColorHex)}"></span> ${esc(m.baseColorHex)}`, esc(m.metallic.media), esc(`${m.roughness.media} (${m.roughness.min}–${m.roughness.max})`), esc(Object.entries(m.texturas).filter(([k, v]) => v === true).map(([k]) => k).join(', ')), esc(m.extensoes.join(', ')), esc(m.alphaMode)]));
  return `<section><h2>Materiais (valores efetivos)</h2><p class="lead">Fator do material × média da textura, em espaço linear. Sem manifesto, o validador não afirma de que material físico se trata.</p>${table(['Arquivo', 'Material', 'Cor base', 'Metallic', 'Roughness (faixa)', 'Texturas', 'Extensões', 'Alpha'], rows, { scroll: true })}</section>`;
}

/** @param {any[]} A */
function texturesTable(A) {
  const rows = A.flatMap((r) => (r.texturas || []).map((/** @type {any} */ t) => {
    const s = t.stats;
    const thumb = s?.thumbnail ? `<img class="thumb" alt="miniatura de ${esc(t.name)}" src="${s.thumbnail}">` : '';
    const ch = s ? s.porCanal.map((/** @type {any} */ c) => `${Math.round(c.mean)}±${Math.round(c.stdev)}`).join(' / ') : esc(t.decode || '—');
    return [thumb, esc(shortName(r.arquivo)), esc(t.name), esc([...new Set(t.usages.map((/** @type {any} */ u) => u.role))].join(', ') || 'sem uso'), esc(t.mime || '—'), s ? `${s.width}×${s.height}` : '—', esc(mb(t.bytes)), esc(ch), s ? esc(`${s.blackPct}%`) : '—', s?.normal ? esc(`${s.normal.invalidPct}%`) : '—'];
  }));
  return `<section><h2>Texturas</h2><p class="lead">Miniaturas aparecem para texturas com problema. Média±desvio por canal (0–255). Normal inválido = % de pixels que não representam um vetor de superfície válido.</p>${table(['', 'Arquivo', 'Imagem', 'Uso', 'Formato', 'Resolução', 'Tamanho', 'Média±desvio por canal', 'Pretos', 'Normal inválido'], rows, { scroll: true })}</section>`;
}

/** @param {any[]} A */
function recommendations(A) {
  /** @type {Map<string, Set<string>>} */
  const rec = new Map();
  for (const r of A) for (const c of r.verificacoes) {
    if (c.status !== 'FAIL' && c.status !== 'WARN') continue;
    const text = /** @type {any} */ (RECOMMENDATIONS)[c.id] || c.recommendation;
    if (!text) continue;
    if (!rec.has(text)) rec.set(text, new Set());
    /** @type {Set<string>} */ (rec.get(text)).add(shortName(r.arquivo));
  }
  const rows = [...rec.entries()].map(([t, files]) => [esc(t), esc([...files].join(', '))]);
  return `<section><h2>Recomendações</h2><p class="lead">Ações sugeridas, agrupadas. A correção dos assets pertence à missão de produção (Antigravity).</p>${table(['Recomendação', 'Arquivos afetados'], rows)}</section>`;
}

/** @param {any} c */
function method(c) {
  return `<section><h2>Como ler e limitações</h2><div class="note">PASS só é registrado para o que foi efetivamente verificado. NOT_VERIFIED indica verificação não executada (ex.: decodificação indisponível, ausência de manifesto). Comando: <code>${esc(c.comando || '')}</code></div></section>`;
}
