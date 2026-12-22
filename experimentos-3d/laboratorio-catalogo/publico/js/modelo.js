// Modelo: carrega os GLBs, liga cada peça do produto.json aos nós e aplica separação, corte e isolamento.
import * as THREE from "../vendor/three.js";
import { GLTFLoader } from "../vendor/addons/loaders/GLTFLoader.js";
import { MM } from "./palco.js";

const leitor = new GLTFLoader();
export async function lerGlb(url, progresso) {
  const g = await leitor.loadAsync(url, (e) => progresso?.(e.loaded, e.total));
  return g.scene;
}

const FANTASMA = new THREE.MeshBasicMaterial({ color: "#8a94a0", transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide });

export class Modelo {
  constructor(produto, base, gl) {
    Object.assign(this, { p: produto, base, anis: Math.min(8, gl.capabilities.getMaxAnisotropy()) });
    this.grupo = new THREE.Group();
    this.niveis = {}; this.separa = 0; this.emCorte = false; this.isolada = null; this.placa = true;
    this.plano = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
    this.sim = new Map(); // nome do nó -> { d: Vector3 em mm, giro: rad, escalaY }
  }

  async carregar(nivel, progresso) {
    if (!this.niveis[nivel]) {
      const cena = await lerGlb(`${this.base}/${nivel}.glb`, progresso), nos = new Map();
      cena.scale.setScalar(MM / this.p.unidadesPorMm);
      cena.traverse((o) => {
        if (o.name) nos.set(o.name, { o, base: o.position.clone() });
        if (!o.isMesh) return;
        o.castShadow = o.receiveShadow = true;
        o.userData.mat = o.material;
        for (const t of ["map", "normalMap", "roughnessMap", "metalnessMap"]) if (o.material[t]) o.material[t].anisotropy = this.anis;
      });
      cena.visible = false;
      this.grupo.add(cena);
      this.niveis[nivel] = { cena, nos };
    }
    return this.niveis[nivel];
  }

  async usar(nivel, progresso) {
    await this.carregar(nivel, progresso);
    this.nivel = nivel;
    if (this.emCorte) await this.cortar(true); else this.aplicar();
  }

  async cortar(liga, progresso) {
    const c = this.p.corte;
    if (liga && c.modo === "malha") await this.carregar("corte", progresso);
    if (liga && c.modo === "plano") this.tampas(this.niveis[this.nivel]);
    this.emCorte = liga;
    this.aplicar();
  }

  /**
   * Corte por plano com tampa plana. Para cada malha fechada, o estêncil conta faces de trás menos faces da frente;
   * onde sobra algo, o plano atravessa o material e a tampa é pintada ali, exatamente no plano do corte.
   * Pintar só a face interna (versão anterior) piscava onde duas peças se encostam.
   */
  tampas({ cena }) {
    if (cena.userData.tampas) return;
    const inteiras = new Set(this.p.corte.inteiras ?? []), alvos = [], lista = cena.userData.tampas = [];
    const folha = new THREE.PlaneGeometry(1, 1), caixa = new THREE.Box3(), meio = new THREE.Vector3(), lados = new THREE.Vector3(), reto = new THREE.Quaternion();
    const conta = (side, op) => new THREE.MeshBasicMaterial({ side, clippingPlanes: [this.plano], colorWrite: false, depthWrite: false, depthTest: false, stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op });
    const atras = conta(THREE.BackSide, THREE.IncrementWrapStencilOp), frente = conta(THREE.FrontSide, THREE.DecrementWrapStencilOp);
    const por = (pai, dono, geo, mat) => {
      const t = new THREE.Mesh(geo, mat);
      Object.assign(t.userData, { tampa: true, dono }); t.visible = false; t.raycast = () => {};
      t.layers.set(1); t.renderOrder = 10 + lista.length; // camada 1: fora da sombra de contato
      pai.add(t); lista.push(t);
      return t;
    };
    cena.traverse((o) => { if (o.isMesh && !inteiras.has(this.pecaDe(o)?.id)) alvos.push(o); });
    for (const o of alvos) {
      por(o, o, o.geometry, atras); por(o, o, o.geometry, frente);
      const cor = this.p.corte.cores?.[o.material.name] ?? "#9aa3ad";
      const t = por(cena, o, folha, new THREE.MeshBasicMaterial({ color: cor, side: THREE.DoubleSide, toneMapped: false, stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.ZeroStencilOp, stencilZFail: THREE.ZeroStencilOp, stencilZPass: THREE.ZeroStencilOp }));
      t.frustumCulled = false; o.geometry.boundingBox ?? o.geometry.computeBoundingBox();
      t.onBeforeRender = () => { // só o retângulo da peça, onde ela estiver: poupa a placa de vídeo
        caixa.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
        caixa.getCenter(meio).setZ(0); caixa.getSize(lados).multiplyScalar(1.01).setZ(1);
        t.matrixWorld.compose(meio, reto, lados);
      };
    }
  }

  /** Sobe na hierarquia até o nó declarado em alguma peça. */
  pecaDe(o) {
    for (let n = o; n; n = n.parent) {
      const p = this.p.pecas.find((q) => q.nos.includes(n.name));
      if (p) return p;
    }
    return null;
  }

  *nosDe(peca) {
    for (const n of peca.nos) for (const v of Object.values(this.niveis)) if (v.nos.has(n)) yield v.nos.get(n).o;
  }

  /** Só posições quando vestir = false: usado a cada quadro da simulacao. */
  aplicar(vestir = true) {
    const malha = this.p.corte.modo === "malha", some = new Set(this.emCorte ? this.p.corte.ocultar ?? [] : []);
    for (const [nome, v] of Object.entries(this.niveis)) {
      v.cena.visible = nome === this.nivel || (nome === "corte" && this.emCorte);
      const cortados = malha && this.emCorte && nome !== "corte" ? this.niveis.corte.nos : null;
      for (const [n, { o, base }] of v.nos) {
        const peca = this.p.pecas.find((q) => q.nos.includes(n)), s = this.sim.get(n);
        o.position.copy(base);
        if (peca?.separa) { const e = peca.separaNos?.[n] ?? peca.separa; o.position.add(new THREE.Vector3(...e).multiplyScalar(this.separa * this.p.unidadesPorMm)); }
        if (s?.d) o.position.add(s.d.clone().multiplyScalar(this.p.unidadesPorMm));
        if (s?.giro !== undefined) o.rotation.y = s.giro;
        if (s?.escalaY !== undefined) o.scale.y = s.escalaY;
        if (peca) o.visible = !some.has(n) && !(cortados?.has(n) && nome !== "corte");
      }
      const placa = v.nos.get(this.p.plaqueta);
      if (placa) { placa.o.visible = this.placa && !this.isolada; placa.o.position.y = placa.base.y - this.separa * (this.p.subirSeparado ?? 0) * this.p.unidadesPorMm; }
      if (vestir) this.vestir(v.cena);
    }
    this.grupo.position.y = this.separa * (this.p.subirSeparado ?? 0) * MM;
  }

  vestir(cena) {
    const inteiras = new Set(this.p.corte.inteiras ?? []), plano = this.emCorte && this.p.corte.modo === "plano";
    cena.traverse((o) => {
      if (!o.isMesh) return;
      const peca = this.pecaDe(o.userData.dono ?? o), fora = this.isolada && peca && peca.id !== this.isolada;
      if (o.userData.tampa) { o.visible = plano && !fora; return; }
      o.material = fora ? FANTASMA : o.userData.mat;
      o.castShadow = !fora;
      if (!fora) {
        const corta = plano && peca && !inteiras.has(peca.id) ? [this.plano] : null;
        if ((o.material.clippingPlanes ?? null)?.length !== corta?.length) { o.material.clippingPlanes = corta; o.material.clipShadows = true; o.material.needsUpdate = true; }
      }
    });
  }

  caixa(peca = null) {
    const b = new THREE.Box3(), aux = new THREE.Box3();
    b.partes = [];
    this.grupo.updateWorldMatrix(true, true);
    const junta = (o) => o.traverseVisible((m) => { if (m.isMesh && !m.userData.tampa) { m.geometry.boundingBox ?? m.geometry.computeBoundingBox(); b.partes.push(aux.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).clone()); b.union(aux); } });
    if (peca) for (const o of this.nosDe(peca)) { let v = o.visible; for (let n = o.parent; n; n = n.parent) v &&= n.visible; if (v) junta(o); }
    if (b.isEmpty()) for (const v of Object.values(this.niveis)) if (v.cena.visible) junta(v.cena);
    return b;
  }
}
