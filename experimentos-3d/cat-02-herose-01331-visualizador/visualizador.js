import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";

const $ = (id) => document.getElementById(id), S = 0.0045, palco = $("palco"), aviso = $("aviso");
const BYTES = { desktop: 3497204, mobile: 2747792 };
// deslocamento de cada peça, em mm, com a vista totalmente separada
const SEPARA = { Junta_Castelo: 14, Castelo_Bronze: 28, Parafuso_Castelo_1: 62, Parafuso_Castelo_2: 62, Parafuso_Castelo_3: 62, Parafuso_Castelo_4: 62, Gaxeta_PTFE: 50, Bucha_Gaxeta: 62, Mola_Prato: 72, Porca_Prensa_Gaxeta: 82, Haste_Inox: 130, Volante_Aluminio: 165, Arruela_Volante: 178, Porca_Volante: 188 };
const VISTAS = { foto: [45.32, 11.08], perfil: [0, 0], topo: [25, 62], boca: [90, 0] };
const modelos = {};
let atual = null, placa = false, vista = "foto";

const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true });
gl.setPixelRatio(Math.min(devicePixelRatio, 2));
gl.toneMapping = THREE.ACESFilmicToneMapping;
palco.append(gl.domElement);
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 0.05, 60);
const luz = new THREE.DirectionalLight("#ffffff", 1.4);
luz.position.set(-2, 5, 4);
cena.add(luz);
const orb = new OrbitControls(cam, gl.domElement);
orb.enablePan = false;
let pendente = false;
const desenhar = () => { if (!pendente) { pendente = true; requestAnimationFrame(() => { pendente = false; gl.render(cena, cam); }); } };
orb.addEventListener("change", desenhar);

function enquadrar(nome) {
  vista = nome;
  const sep = $("separa").value / 100, [az, el] = VISTAS[nome].map((g) => g * Math.PI / 180);
  const alto = 172 + 190 * sep, larg = placa ? 175 : 150, meio = Math.tan(cam.fov * Math.PI / 360);
  const dist = Math.max(alto, larg / cam.aspect) * S * 1.16 / (2 * meio) + 60 * S;
  orb.target.set(0, (nome === "topo" ? 95 : 80) * S + 95 * S * sep, 0);
  cam.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist).add(orb.target);
  orb.minDistance = dist * 0.25; orb.maxDistance = dist * 2;
  orb.update(); desenhar();
}

function pose() {
  const abre = $("abre").value / 100, sep = $("separa").value / 100, m = modelos[atual];
  if (!m) return;
  for (const n in modelos) modelos[n].visible = n === atual;
  const raiz = m.getObjectByName("HEROSE_01331_2533_000"), d = raiz.userData, sobe = abre * d.cursoMm * S;
  const giro = raiz.getObjectByName("Conjunto_Haste_Volante");
  giro.position.y = sobe;
  giro.rotation.y = abre * d.cursoMm / d.passoRoscaMm * 2 * Math.PI;
  raiz.getObjectByName("Conjunto_Obturador").position.y = sobe;
  m.getObjectByName("Plaqueta_Codigo").visible = placa;
  for (const n in SEPARA) {
    const o = raiz.getObjectByName(n);
    o.userData.y0 ??= o.position.y;
    o.position.y = o.userData.y0 + sep * SEPARA[n] * S;
  }
  $("vAbre").textContent = abre === 0 ? "fechada" : abre === 1 ? "aberta" : `${Math.round(abre * 100)}%`;
  $("vSepara").textContent = sep === 0 ? "montada" : `${Math.round(sep * 100)}%`;
  desenhar();
}

async function trocar(nome) {
  if (!modelos[nome]) {
    aviso.hidden = false;
    const loader = new GLTFLoader();
    // imagens por <img>, porque a página não pode buscar endereços blob
    loader.register((parser) => { parser.textureLoader = new THREE.TextureLoader(); return { name: "imagens" }; });
    const g = await loader.loadAsync(`${nome}.glb`, (e) => { aviso.textContent = `Carregando o modelo: ${Math.min(99, Math.round(e.loaded / BYTES[nome] * 100))}%`; });
    modelos[nome] = g.scene;
    cena.add(g.scene);
    aviso.hidden = true;
  }
  atual = nome;
  document.querySelectorAll("[data-modelo]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.modelo === nome));
  pose();
}
const falhou = (e) => { console.error(e); aviso.hidden = false; aviso.textContent = "Não foi possível carregar o modelo. Recarregue a página para tentar de novo."; };

$("abre").addEventListener("input", pose);
$("separa").addEventListener("input", () => { pose(); enquadrar(vista); });
$("placa").addEventListener("click", (e) => { placa = !placa; e.currentTarget.setAttribute("aria-pressed", placa); pose(); });
document.querySelectorAll("[data-vista]").forEach((b) => b.addEventListener("click", () => enquadrar(b.dataset.vista)));
document.querySelectorAll("[data-modelo]").forEach((b) => b.addEventListener("click", () => trocar(b.dataset.modelo).catch(falhou)));
const tamanho = new ResizeObserver(() => {
  const w = palco.clientWidth, h = palco.clientHeight;
  gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); enquadrar(vista);
});
tamanho.observe(palco);

try {
  const hdr = await new RGBELoader().loadAsync("estudio.hdr");
  const pm = new THREE.PMREMGenerator(gl);
  cena.environment = pm.fromEquirectangular(hdr).texture;
  cena.environmentRotation.y = 1.5 * Math.PI;
  await trocar(innerWidth < 700 ? "mobile" : "desktop");
} catch (e) { falhou(e); }
