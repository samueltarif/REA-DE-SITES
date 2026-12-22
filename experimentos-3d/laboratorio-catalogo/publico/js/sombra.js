// Sombra de contato: silhueta vista de baixo, desfocada em dois passos e projetada no piso.
import * as THREE from "../vendor/three.js";

const VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
const DESFOQUE = `uniform sampler2D mapa; uniform vec2 passo; varying vec2 vUv;
void main(){ vec4 s = vec4(0.0); float p = 0.0;
  for (int i = -7; i <= 7; i++) { float w = exp(-float(i*i) / 22.0); s += texture2D(mapa, vUv + passo * float(i)) * w; p += w; }
  gl_FragColor = s / p; }`;

export class SombraContato {
  constructor(lado, n = 512) {
    this.lado = lado; this.n = n;
    const rt = () => new THREE.WebGLRenderTarget(n, n, { generateMipmaps: false });
    this.a = rt(); this.b = rt();
    this.cam = new THREE.OrthographicCamera(-lado / 2, lado / 2, lado / 2, -lado / 2, 0, 1.1);
    this.cam.rotation.x = Math.PI / 2; // olha para cima a partir do piso
    this.fundo = new THREE.MeshDepthMaterial({ depthTest: false, depthWrite: false, side: THREE.DoubleSide });
    this.fundo.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace("gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );", "gl_FragColor = vec4( vec3( 0.0 ), pow( 1.0 - fragCoordZ, 2.2 ) );");
    };
    this.desf = new THREE.ShaderMaterial({ uniforms: { mapa: { value: null }, passo: { value: new THREE.Vector2() } }, vertexShader: VERT, fragmentShader: DESFOQUE, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.desf);
    this.quad.frustumCulled = false;
    this.cenaQuad = new THREE.Scene().add(this.quad);
    this.piso = new THREE.Mesh(new THREE.PlaneGeometry(lado, lado), new THREE.MeshBasicMaterial({ map: this.a.texture, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false }));
    this.piso.rotation.x = -Math.PI / 2;
    this.piso.scale.y = -1;
    this.piso.material.side = THREE.DoubleSide;
    this.piso.renderOrder = -1;
    this.grupo = new THREE.Group().add(this.cam, this.piso);
  }

  forca(v) { this.piso.material.opacity = v; }

  atualizar(gl, cena) {
    const { piso, cam, a, b, desf } = this, fundo = cena.background, visivel = piso.visible, sm = gl.shadowMap.autoUpdate, cor = gl.getClearAlpha();
    piso.visible = false; cena.background = null; cena.overrideMaterial = this.fundo; gl.shadowMap.autoUpdate = false;
    gl.setClearAlpha(0);
    gl.setRenderTarget(a); gl.clear(); gl.render(cena, cam);
    cena.overrideMaterial = null;
    for (const f of [1.6, 0.8]) {
      for (const [de, para, x, y] of [[a, b, f, 0], [b, a, 0, f]]) {
        desf.uniforms.mapa.value = de.texture;
        desf.uniforms.passo.value.set(x / this.n, y / this.n);
        gl.setRenderTarget(para); gl.clear(); gl.render(this.cenaQuad, cam);
      }
    }
    gl.setRenderTarget(null); gl.setClearAlpha(cor);
    piso.visible = visivel; cena.background = fundo; gl.shadowMap.autoUpdate = sm;
  }
}
