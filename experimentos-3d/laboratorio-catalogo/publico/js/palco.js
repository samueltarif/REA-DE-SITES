// Palco: renderizador, luz de estúdio (clara e escura), câmera orbital e desenho sob demanda.
import * as THREE from "../vendor/three.js";
import { OrbitControls } from "../vendor/addons/controls/OrbitControls.js";
import { RGBELoader } from "../vendor/addons/loaders/RGBELoader.js";
import { SombraContato } from "./sombra.js";

export const MM = 0.01; // 1 mm do produto = 0,01 unidade do palco, para qualquer produto
const LUZES = {
  clara: { ambiente: 1.0, chave: 1.3, recorte: 0.5, exposicao: 1.0, sombra: 0.42 },
  escura: { ambiente: 0.72, chave: 1.9, recorte: 2.6, exposicao: 0.98, sombra: 0.7 },
};
const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
const suave = (t) => t * t * (3 - 2 * t);

export class Palco {
  constructor(el) {
    this.el = el;
    const r = this.gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: true, powerPreference: "high-performance" });
    this.densidade = Math.min(devicePixelRatio, 2); this.escala = 1; this.ms = 16; this.tAnt = 0;
    r.setPixelRatio(this.densidade);
    r.toneMapping = THREE.NeutralToneMapping;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.localClippingEnabled = true;
    el.append(r.domElement);
    this.cena = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(22, 1, 0.05, 80);
    this.cam.layers.enable(1); // tampas do corte
    this.chave = new THREE.DirectionalLight("#fff6ea", 1.5);
    this.chave.position.set(-2.2, 4.2, 3.2);
    this.chave.castShadow = true;
    this.chave.shadow.mapSize.set(2048, 2048);
    Object.assign(this.chave.shadow.camera, { left: -1.4, right: 1.4, top: 2.6, bottom: -1.6, near: 0.5, far: 12 });
    this.chave.shadow.bias = -0.0004;
    this.chave.shadow.normalBias = 0.004;
    this.chave.shadow.radius = 5;
    this.recorte = new THREE.DirectionalLight("#f3f6ff", 0.5);
    this.recorte.position.set(3, 2.2, -3.4);
    this.sombra = new SombraContato(3.2);
    this.cena.add(this.chave, this.recorte, this.sombra.grupo);
    this.orb = new OrbitControls(this.cam, r.domElement);
    Object.assign(this.orb, { enableDamping: true, dampingFactor: 0.09, zoomToCursor: true, rotateSpeed: 0.85, minPolarAngle: 0.001, maxPolarAngle: Math.PI - 0.001 });
    this.orb.addEventListener("change", () => this.desenhar());
    this.antes = null; this.depois = null; this.pintar = null; this.sombraSuja = true;
    this.animacoes = new Set(); this.quadros = []; this.recuo = 1;
    new ResizeObserver(() => this.medir()).observe(el);
    this.medir();
  }

  async ambiente(url) {
    const hdr = await new RGBELoader().setDataType(THREE.FloatType).loadAsync(url), pm = new THREE.PMREMGenerator(this.gl), d = hdr.image.data;
    for (let i = 0; i < d.length; i += 4) { // tira a dominante azulada do estúdio: aço neutro
      const y = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
      for (let c = 0; c < 3; c++) d[i + c] += (y - d[i + c]) * 0.75;
    }
    this.mapas = { escura: pm.fromEquirectangular(hdr).texture };
    // luz clara: mesmo estúdio dentro de uma tenda branca, como na foto de catálogo
    for (let i = 0; i < d.length; i += 4) {
      const alto = 1 - Math.floor(i / 4 / hdr.image.width) / hdr.image.height, tenda = 0.05 + 0.27 * alto;
      for (let c = 0; c < 3; c++) d[i + c] = Math.min(d[i + c], 30) * 0.95 + tenda;
    }
    hdr.needsUpdate = true;
    this.mapas.clara = pm.fromEquirectangular(hdr).texture;
    this.cena.environmentRotation.y = 1.5 * Math.PI;
    hdr.dispose(); pm.dispose();
  }

  iluminar(nome) {
    const l = LUZES[nome];
    this.cena.environment = this.mapas[nome];
    this.cena.environmentIntensity = l.ambiente;
    this.chave.intensity = l.chave; this.recorte.intensity = l.recorte;
    this.gl.toneMappingExposure = l.exposicao;
    this.sombra.forca(l.sombra);
    this.desenhar();
  }

  medir() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    if (!w || !h) return;
    this.gl.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    this.aoMedir?.();
    this.desenhar();
  }

  /** Pede um quadro; sem mudanças, nada é desenhado (poupa bateria e placa de vídeo). */
  desenhar(sombra = false) {
    this.sombraSuja ||= sombra;
    if (this.pedido) return;
    this.pedido = requestAnimationFrame((t) => {
      this.pedido = 0;
      this.quadros.push(t);
      this.regular(t);
      if (this.quadros.length > 600) this.quadros.shift();
      for (const a of this.animacoes) a(t);
      this.orb.update();
      if (this.sombraSuja) { this.sombra.atualizar(this.gl, this.cena); this.sombraSuja = false; }
      (this.pintar ?? (() => this.gl.render(this.cena, this.cam)))();
      if (this.animacoes.size) this.desenhar();
    });
  }

  /** Resolução adaptativa: em movimento baixa a densidade se a placa não acompanhar; parado, volta à nitidez total. */
  regular(t) {
    const dt = t - this.tAnt; this.tAnt = t;
    if (dt < 100) this.ms += (dt - this.ms) * 0.12;
    if (this.ms > 21 && this.densidade * this.escala > 0.9 && this.escala > 0.45) this.densificar(this.escala * 0.8);
    clearTimeout(this.repouso);
    if (this.escala < 1) this.repouso = setTimeout(() => { this.densificar(1); this.tAnt = 0; this.desenhar(); }, 220);
  }

  densificar(e) { this.escala = e; this.ms = 15; this.gl.setPixelRatio(this.densidade * e); }

  /** Anima de 0 a 1; a mesma chave substitui a animação anterior. */
  animar(chave, dur, fn) {
    this.parar(chave);
    if (reduzido || dur <= 0) { fn(1); this.desenhar(); return Promise.resolve(); }
    return new Promise((ok) => {
      let t0 = null;
      const passo = (t) => {
        t0 ??= t;
        const k = Math.min(1, (t - t0) / dur);
        fn(suave(k));
        if (k === 1) { this.animacoes.delete(passo); ok(); }
      };
      passo.chave = chave;
      this.animacoes.add(passo);
      this.desenhar();
    });
  }

  parar(chave) { for (const a of this.animacoes) if (a.chave === chave) this.animacoes.delete(a); }

  /** Enquadra a partir de um ângulo (graus). Usa os cantos das caixas de cada peça: ocupa o máximo da tela. */
  enquadrar(caixa, [az, el], { dur = 700, folga = 1.08 } = {}) {
    const a = az * Math.PI / 180, e = Math.min(89.9, el) * Math.PI / 180;
    const dir = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    const alvo = caixa.getCenter(new THREE.Vector3()), cantos = [], dir2 = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize(), cima = new THREE.Vector3().crossVectors(dir, dir2);
    const tv = Math.tan(this.cam.fov * Math.PI / 360), th = tv * this.cam.aspect, p = new THREE.Vector3();
    for (const b of caixa.partes ?? [caixa]) for (let i = 0; i < 8; i++) {
      p.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(alvo);
      cantos.push([p.dot(dir2), p.dot(cima), p.dot(dir)]);
    }
    let dist = 6;
    for (let n = 0; n < 6; n++) { // centraliza o contorno em perspectiva e recalcula a distância
      const lim = (e) => cantos.map((c) => c[e] / (dist - c[2])), meio = [0, 1].map((e) => (Math.max(...lim(e)) + Math.min(...lim(e))) / 2 * dist);
      alvo.addScaledVector(dir2, meio[0]).addScaledVector(cima, meio[1]);
      for (const c of cantos) { c[0] -= meio[0]; c[1] -= meio[1]; }
      dist = Math.max(0.2, ...cantos.map((c) => c[2] + Math.max(Math.abs(c[0]) / th, Math.abs(c[1]) / tv) * folga));
    }
    this.irPara(alvo, dir, dist, dur);
  }

  irPara(alvo, dir, dist, dur) {
    const a0 = this.orb.target.clone(), o0 = this.cam.position.clone().sub(a0), s0 = new THREE.Spherical().setFromVector3(o0);
    const s1 = new THREE.Spherical().setFromVector3(dir.clone().multiplyScalar(dist));
    let d = (s1.theta - s0.theta) % (2 * Math.PI);
    if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    this.orb.minDistance = 0.12; this.orb.maxDistance = Math.max(dist * 2.4, 6);
    const s = new THREE.Spherical();
    return this.animar("camera", dur, (k) => {
      s.set(s0.radius + (s1.radius - s0.radius) * k, s0.phi + (s1.phi - s0.phi) * k, s0.theta + d * k);
      this.orb.target.lerpVectors(a0, alvo, k);
      this.cam.position.setFromSpherical(s).add(this.orb.target);
    });
  }
}
