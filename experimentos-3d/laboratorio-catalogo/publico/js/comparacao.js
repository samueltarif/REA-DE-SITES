// Comparação com a referência: CAD oficial na mesma câmera (tela dividida) ou imagem ao lado do modelo no mesmo ângulo.
import * as THREE from "../vendor/three.js";
import { MM } from "./palco.js";
import { lerGlb } from "./modelo.js";

const $ = (id) => document.getElementById(id);

export class Comparacao {
  constructor(palco, modelo, base) { Object.assign(this, { palco, modelo, base, atual: null, divide: 0.5 }); }

  async ligar(ref) {
    this.desligar();
    if (!ref) return;
    this.atual = ref;
    if (ref.tipo === "cad") { await this.cad(ref); if (this.atual !== ref) return; }
    else {
      $("refImg").src = `${this.base}/${ref.imagem}`; $("refImg").alt = ref.titulo;
      $("refTexto").textContent = ref.nota;
      $("referencia").hidden = false; $("palco").classList.add("dividido");
    }
    this.palco.medir();
  }

  desligar() {
    $("referencia").hidden = true; $("divisor").hidden = true; $("palco").classList.remove("dividido");
    this.palco.pintar = null; this.atual = null;
    if (this.oficial) this.oficial.visible = false;
    this.palco.medir();
  }

  async cad(ref) {
    if (!this.oficial) {
      const cena = await lerGlb(`${this.base}/${ref.arquivo}`);
      const cinza = new THREE.MeshStandardMaterial({ color: "#9ba3ac", roughness: 0.55, metalness: 0.1 });
      cena.scale.setScalar(MM / ref.unidadesPorMm);
      if (ref.giroX) cena.rotation.x = ref.giroX * Math.PI / 180;
      cena.traverse((o) => { if (o.isMesh) { o.material = cinza; o.castShadow = o.receiveShadow = true; if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); } });
      cena.position.y = this.modelo.p.alturaBase * MM;
      this.oficial = new THREE.Group().add(cena);
      this.palco.cena.add(this.oficial);
    }
    this.palco.pintar = () => this.pintar();
    $("divisor").hidden = false;
    this.dividir(this.divide);
  }

  dividir(v) { this.divide = v; $("divisor").style.left = `${v * 100}%`; this.palco.desenhar(); }

  pintar() {
    const { gl, cena, cam } = this.palco, w = this.palco.el.clientWidth, h = this.palco.el.clientHeight, x = Math.round(w * this.divide);
    gl.setScissorTest(true);
    for (const [oficial, x0, larg] of [[true, 0, x], [false, x, w - x]]) {
      if (larg <= 0) continue;
      this.oficial.visible = oficial; this.modelo.grupo.visible = !oficial;
      gl.setScissor(x0, 0, larg, h);
      gl.render(cena, cam);
    }
    gl.setScissorTest(false);
    this.oficial.visible = false; this.modelo.grupo.visible = true;
  }
}
