// Simulação ilustrativa dirigida por dados: curvas por etapa, movimentos de peças, molas, membrana e partículas de gás.
import * as THREE from "../vendor/three.js";
import { MM } from "./palco.js";

export function curva(pontos, t) {
  if (t <= pontos[0][0]) return pontos[0][1];
  for (let i = 1; i < pontos.length; i++) {
    const [x0, y0] = pontos[i - 1], [x1, y1] = pontos[i];
    if (t <= x1) { const k = (t - x0) / (x1 - x0 || 1); return y0 + (y1 - y0) * k * k * (3 - 2 * k); }
  }
  return pontos.at(-1)[1];
}

function ponto() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.45, "rgba(255,255,255,.75)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export class Simulacao {
  constructor(modelo) {
    this.m = modelo; this.cfg = modelo.p.simulacao; this.t = 0; this.ativa = false;
    if (this.cfg.fluxo) this.criarFluxo();
  }

  criarFluxo() {
    const f = this.cfg.fluxo, n = f.quantidade;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.pontos = new THREE.Points(geo, new THREE.PointsMaterial({ size: f.tamanho * MM, map: ponto(), vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.95 }));
    this.pontos.frustumCulled = false; this.pontos.visible = false;
    this.m.grupo.add(this.pontos);
    this.part = Array.from({ length: n }, (_, i) => ({ s: i / n, a: Math.random(), b: Math.random(), v: 0.8 + Math.random() * 0.4 }));
    // cada caminho: pontos [x, y, z, espalhamento]; "volta" leva a partícula por um azimute próprio em torno do eixo
    this.caminho = (p) => f.pontos.map((q) => q.volta
      ? [Math.cos(p.a * Math.PI) * -q.volta, q.y, -Math.sin(p.a * Math.PI) * q.volta]
      : [q[0], q[1] + (p.b - 0.5) * q[3], q[2] - p.a * q[3] * 0.5]);
    for (const p of this.part) {
      const v = this.caminho(p).map((q) => new THREE.Vector3(...q).add(new THREE.Vector3(0, this.m.p.alturaBase, 0)).multiplyScalar(MM));
      const trechos = v.map((q, i) => (i ? q.distanceTo(v[i - 1]) : 0)), soma = (l) => l.reduce((x, y) => x + y, 0);
      p.sede = soma(trechos.slice(0, f.pontos.findIndex((q) => q.sede) + 1)) / soma(trechos);
      p.c = new THREE.CatmullRomCurve3(v, false, "centripetal").getSpacedPoints(90);
    }
    this.alta = new THREE.Color(f.corEntrada); this.baixa = new THREE.Color(f.corSaida);
  }

  valor(nome) { return this.cfg.curvas[nome] ? curva(this.cfg.curvas[nome], this.t) : 0; }

  /** Posiciona tudo para o instante t (0 a 1). Com a simulação desligada volta ao repouso. */
  posicionar(t) {
    this.t = t;
    const { sim } = this.m;
    for (const mv of this.cfg.movimentos) {
      const v = this.ativa ? this.valor(mv.curva) : 0;
      for (const n of mv.nos) {
        const e = { d: new THREE.Vector3(0, v * (mv.sentido ?? -1), 0) };
        if (mv.passo) e.giro = -v / mv.passo * 2 * Math.PI * (mv.sentidoGiro ?? 1);
        sim.set(n, e);
      }
    }
    for (const mo of this.cfg.molas ?? []) {
      const topo = this.ativa ? this.valor(mo.topo) : 0, base = this.ativa ? this.valor(mo.base) : 0;
      sim.set(mo.no, { d: new THREE.Vector3(0, -base, 0), escalaY: (mo.comprimento - topo + base) / mo.comprimento });
    }
    for (const me of this.cfg.membranas ?? []) this.flexionar(me, this.ativa ? this.valor(me.curva) : 0);
    this.m.aplicar(false);
  }

  flexionar({ no, raioPlano, raioFixo }, desce) {
    for (const nv of Object.values(this.m.niveis)) nv.nos.get(no)?.o.traverse((o) => {
      if (!o.isMesh) return;
      const u = this.m.p.unidadesPorMm, a = o.geometry.attributes.position;
      const y0 = o.userData.y0 ??= Float32Array.from({ length: a.count }, (_, i) => a.getY(i));
      for (let i = 0; i < a.count; i++) {
        const r = Math.hypot(a.getX(i), a.getZ(i)) / u, k = Math.min(1, Math.max(0, (raioFixo - r) / (raioFixo - raioPlano)));
        a.setY(i, y0[i] - desce * u * k * k * (3 - 2 * k));
      }
      a.needsUpdate = true;
    });
  }

  fluir(dt) {
    if (!this.pontos) return;
    const vazao = this.ativa ? this.valor("vazao") : 0;
    this.pontos.visible = this.ativa && this.m.emCorte && this.m.separa === 0 && !this.m.isolada && this.t > 0.02;
    if (!this.pontos.visible) return;
    const { position: a, color: c } = this.pontos.geometry.attributes, cor = new THREE.Color(), f = this.cfg.fluxo;
    this.part.forEach((p, i) => {
      p.s = (p.s + dt * vazao * p.v * f.velocidade) % 1;
      const q = p.c[Math.floor(p.s * 90)], chega = this.t < 0.06 ? p.sede * this.t / 0.06 : p.sede + (1 - p.sede) * this.valor("alcance");
      const some = p.s > chega;
      a.setXYZ(i, some ? 1e3 : q.x, q.y, q.z);
      cor.copy(this.alta).lerp(this.baixa, Math.min(1, Math.max(0, (p.s - p.sede + 0.02) / 0.05)));
      c.setXYZ(i, cor.r, cor.g, cor.b);
    });
    a.needsUpdate = c.needsUpdate = true;
  }

  etapa() { return this.cfg.etapas.find((e) => this.t <= e.ate) ?? this.cfg.etapas.at(-1); }
}
