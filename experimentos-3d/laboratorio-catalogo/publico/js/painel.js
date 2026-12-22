// Painel: monta a interface a partir do produto.json. Não conhece o palco; só avisa o app pelas funções recebidas.
export const $ = (id) => document.getElementById(id);
const ORIGEM = { cad: "Forma do CAD oficial do fabricante.", foto: "Forma lida da foto e do desenho do fabricante.", refinada: "Forma do CAD oficial, com detalhes refinados pela foto do fabricante.", ilustrativa: "Peça interna ilustrativa, lida do desenho em corte.", estimada: "Forma estimada: sem medida publicada." };
const CURTO = { cad: "CAD oficial", foto: "referência", refinada: "CAD refinado", ilustrativa: "ilustrativa", estimada: "estimada" };

function el(tag, texto, attrs = {}) {
  const e = document.createElement(tag);
  if (texto) e.textContent = texto;
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

export function botao(texto, aoClicar, attrs) {
  const b = el("button", texto, { type: "button", ...attrs });
  b.addEventListener("click", () => aoClicar(b));
  return b;
}

export function marcar(seletor, teste) {
  for (const b of document.querySelectorAll(seletor)) b.setAttribute("aria-pressed", teste(b));
}

export function montar(p, acoes) {
  document.title = `${p.nome} ${p.codigo}`;
  $("fabricante").textContent = p.fabricante; $("nome").textContent = p.nome; $("codigo").textContent = p.codigo;
  $("dica").textContent = "Arraste para girar, use a roda para aproximar e clique em uma peça para inspecionar.";
  for (const v of p.vistas) $("vistas").append(botao(v.titulo, () => acoes.vista(v.id), { "data-vista": v.id }));
  $("comparar").append(botao("Nenhuma", () => acoes.comparar(null), { "data-ref": "" }));
  for (const r of p.referencias) $("comparar").append(botao(r.titulo, () => acoes.comparar(r), { "data-ref": r.id }));
  for (const q of p.pecas) {
    const b = botao("", () => acoes.peca(q.id), { "data-peca": q.id });
    b.append(el("span", q.titulo), el("small", CURTO[q.origem]));
    const li = el("li"); li.append(b); $("pecas").append(li);
  }
  $("fFechar").addEventListener("click", () => acoes.peca(null));
  for (const g of p.medidas) {
    $("medidas").append(el("h3", g.titulo), el("p", g.nota));
    const dl = el("dl");
    for (const [k, v] of g.itens) dl.append(el("dt", k), el("dd", v));
    $("medidas").append(dl);
  }
}

export function ficha(q) {
  $("ficha").hidden = !q;
  for (const b of document.querySelectorAll("[data-peca]")) b.setAttribute("aria-current", b.dataset.peca === q?.id);
  if (!q) return;
  $("fNome").textContent = q.titulo; $("fTexto").textContent = `${q.material}. ${q.texto}`; $("fOrigem").textContent = ORIGEM[q.origem];
}

export function contexto(qual) {
  for (const [id, nome] of [["ctxDica", null], ["ctxSim", "sim"], ["ctxCad", "cad"]]) $(id).hidden = nome !== qual;
}
