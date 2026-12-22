// Aplicação do laboratório: une palco, modelo, simulação, comparação e painel. Um único código para todos os produtos.
import * as THREE from "../vendor/three.js";
import { Palco } from "./palco.js";
import { Modelo } from "./modelo.js";
import { Simulacao } from "./simulacao.js";
import { Comparacao } from "./comparacao.js";
import { $, montar, marcar, ficha, contexto } from "./painel.js";

const slug = location.pathname.split("/").filter(Boolean).pop(), base = `/produtos/${slug}`;
const p = await (await fetch(`${base}/produto.json`)).json();
const palco = new Palco($("tela")), modelo = new Modelo(p, base, palco.gl), sim = new Simulacao(modelo), comp = new Comparacao(palco, modelo, base);
const e = { vista: p.vistas[0].id, tocando: false, duracao: p.simulacao.segundos * 1000 };
palco.cena.add(modelo.grupo);

const aviso = (t) => { $("aviso").hidden = !t; $("aviso").textContent = t ?? ""; };
const falha = (x) => { console.error(x); aviso(p.disponivel ? "Não foi possível carregar o modelo. Recarregue a página para tentar de novo." : "Este modelo não está neste computador. Restaure o pacote privado e recarregue a página."); };
const progresso = (a, b) => aviso(`Carregando o modelo ${b ? Math.round(a / b * 100) : 0}%`);

function enquadrar(dur = 700) {
  const ref = comp.atual, v = ref?.vista ?? p.vistas.find((q) => q.id === e.vista)?.angulo ?? p.vistas[0].angulo;
  const agora = modelo.separa;
  if (e.separando !== undefined) { modelo.separa = e.separando; modelo.aplicar(); } // redimensionar no meio da animação: usa o destino
  const peca = modelo.isolada && p.pecas.find((q) => q.id === modelo.isolada), caixa = modelo.caixa(peca);
  if (e.separando !== undefined) { modelo.separa = agora; modelo.aplicar(); }
  if (peca) { const m = caixa.getSize(new THREE.Vector3()).length() * 0.25; for (const b of caixa.partes) b.expandByScalar(m); }
  palco.enquadrar(caixa, v, { dur, folga: 1.09 });
}

function atualizar(sombra = true) {
  marcar("#bCorte", () => modelo.emCorte); marcar("#bSimular", () => sim.ativa); marcar("#bPlaca", () => modelo.placa);
  marcar("#bSeparar", () => modelo.separa > 0.5); marcar("[data-nivel]", (b) => b.dataset.nivel === modelo.nivel);
  marcar("[data-ref]", (b) => b.dataset.ref === (comp.atual?.id ?? "")); marcar("[data-vista]", (b) => !comp.atual?.vista && b.dataset.vista === e.vista);
  contexto(sim.ativa ? "sim" : comp.atual?.tipo === "cad" ? "cad" : null);
  palco.sombra.piso.visible = !modelo.isolada;
  palco.desenhar(sombra);
}

function separar(v) {
  modelo.separa = v; modelo.aplicar();
  $("separa").value = Math.round(v * 100); $("vSepara").textContent = `${Math.round(v * 100)}%`;
  palco.desenhar(true);
}

async function animarSeparacao(alvo) {
  if (alvo && sim.ativa) simular(false);
  if (alvo) await comparar(null);
  const de = modelo.separa;
  e.separando = alvo; enquadrar(1500);
  marcar("#bSeparar", () => alvo > 0.5);
  await palco.animar("separa", 1500, (k) => separar(de + (alvo - de) * k));
  if (e.separando === alvo) e.separando = undefined;
}

async function cortar(liga) {
  try { await modelo.cortar(liga, progresso); aviso(null); } catch (x) { falha(x); }
  if (liga && e.vista === "superior") { e.vista = "frontal"; enquadrar(); }
  atualizar();
}

let ultimo = 0;
function quadro(t) {
  const dt = Math.min(0.05, (t - (ultimo || t)) / 1000); ultimo = t;
  if (e.tocando) tempo((sim.t + dt * 1000 / e.duracao) % 1, true);
  sim.fluir(dt); palco.sombraSuja = false;
}
quadro.chave = "simulacao";

function tempo(t, auto = false) {
  sim.posicionar(t);
  if (auto) $("tempo").value = Math.round(t * 1000);
  const et = sim.etapa();
  if ($("etapaNome").textContent !== et.titulo) { $("etapaNome").textContent = et.titulo; $("etapaTexto").textContent = et.texto; }
  palco.desenhar();
}

function tocar(liga) { e.tocando = liga; $("tocar").classList.toggle("parado", !liga); $("tocar").setAttribute("aria-label", liga ? "Pausar" : "Continuar"); }

async function simular(liga) {
  sim.ativa = liga; ultimo = 0;
  if (!liga) { palco.parar("simulacao"); tocar(false); sim.posicionar(0); sim.fluir(0); atualizar(); return; }
  await comparar(null); isolar(null, false);
  if (modelo.separa) { palco.parar("separa"); e.separando = undefined; separar(0); }
  if (!modelo.emCorte) await cortar(true);
  e.vista = "frontal"; sim.posicionar(p.simulacao.enquadrarEm ?? 0); enquadrar(); // quadro que contém o maior curso
  tempo(0, true); tocar(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  palco.animacoes.add(quadro); atualizar();
}

async function comparar(ref) {
  if (!ref && !comp.atual) return;
  if (ref) { if (sim.ativa) await simular(false); isolar(null, false); palco.parar("separa"); e.separando = undefined; if (modelo.separa) separar(0); }
  try {
    await comp.ligar(ref);
    if (ref) { modelo.placa = false; modelo.aplicar(); if (!!ref.corte !== modelo.emCorte) await cortar(!!ref.corte); }
  } catch (x) { falha(x); }
  palco.sombraSuja = true; atualizar(); enquadrar(ref ? 0 : 700);
}

function isolar(id, mover = true) {
  if (modelo.isolada === id) id = null;
  const antes = modelo.isolada;
  modelo.isolada = id; modelo.aplicar();
  ficha(p.pecas.find((q) => q.id === id)); atualizar();
  if (mover && (id || antes)) enquadrar();
}

/** Clique sem arrastar seleciona a peça sob o ponteiro. */
function selecionar() {
  const tela = palco.gl.domElement, raio = new THREE.Raycaster(); let ini = null;
  tela.addEventListener("pointerdown", (ev) => { ini = [ev.clientX, ev.clientY]; palco.parar("camera"); });
  tela.addEventListener("pointerup", (ev) => {
    if (!ini || Math.hypot(ev.clientX - ini[0], ev.clientY - ini[1]) > 5 || sim.ativa || comp.atual) return;
    const r = tela.getBoundingClientRect();
    raio.setFromCamera(new THREE.Vector2((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2), palco.cam);
    const fora = (o) => { for (let n = o; n; n = n.parent) if (!n.visible) return true; return o.userData.tampa || !o.isMesh; };
    const alvo = raio.intersectObject(modelo.grupo, true).find((h) => !fora(h.object) && modelo.pecaDe(h.object) && !(modelo.emCorte && p.corte.modo === "plano" && h.point.z > 0));
    if (alvo) isolar(modelo.pecaDe(alvo.object).id); else if (modelo.isolada) isolar(null);
  });
  tela.addEventListener("wheel", () => palco.parar("camera"), { passive: true });
}

montar(p, { vista: async (id) => { if (comp.atual?.vista) await comparar(null); e.vista = id; enquadrar(); atualizar(false); }, comparar, peca: (id) => { if (sim.ativa) simular(false); comparar(null); isolar(id); } });
$("bSeparar").addEventListener("click", () => animarSeparacao(modelo.separa > 0.5 ? 0 : 1));
$("separa").addEventListener("input", (ev) => { if (sim.ativa) simular(false); palco.parar("separa"); e.separando = undefined; separar(ev.target.value / 100); enquadrar(0); atualizar(); });
$("bCorte").addEventListener("click", async () => { if (sim.ativa) await simular(false); cortar(!modelo.emCorte); });
$("bSimular").addEventListener("click", () => simular(!sim.ativa));
$("bPlaca").addEventListener("click", () => { modelo.placa = !modelo.placa; modelo.aplicar(); atualizar(); });
$("tocar").addEventListener("click", () => tocar(!e.tocando));
$("tempo").addEventListener("input", (ev) => { tocar(false); tempo(ev.target.value / 1000); });
$("corteCad").addEventListener("input", (ev) => comp.dividir(ev.target.value / 1000));
for (const b of document.querySelectorAll("button[data-luz]")) b.addEventListener("click", () => { document.body.dataset.luz = b.dataset.luz; palco.iluminar(b.dataset.luz); marcar("button[data-luz]", (q) => q === b); });
for (const b of document.querySelectorAll("[data-nivel]")) b.addEventListener("click", async () => { try { await modelo.usar(b.dataset.nivel, progresso); aviso(null); sim.posicionar(sim.t); } catch (x) { falha(x); } atualizar(); });
selecionar();

try {
  const nivel = innerWidth < 861 || (navigator.deviceMemory ?? 8) <= 2 ? "celular" : "computador";
  await Promise.all([palco.ambiente("/estudio.hdr"), modelo.usar(nivel, progresso)]);
  palco.iluminar("clara"); aviso(null); enquadrar(0); atualizar();
  palco.aoMedir = () => enquadrar(0);
  window.laboratorio = { palco, modelo, sim, comp, p, separar, cortar, simular, comparar, isolar, enquadrar, tempo, tocar, e, pronto: true };
} catch (x) { falha(x); }
