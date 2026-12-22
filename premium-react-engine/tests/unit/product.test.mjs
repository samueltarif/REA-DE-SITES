// Testes unitários dos módulos reutilizáveis (M-F3.4A): enquadramento, ProductPose, ProgressDriver e trajetórias.
import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { loadTsModule } from "./tsLoaderHelper.mjs";

const framing = loadTsModule("src/engine/product/framing.ts");
const pose = loadTsModule("src/engine/product/productPose.ts");
const { ProgressDriver } = loadTsModule("src/engine/product/progressDriver.ts");
const insetsMod = loadTsModule("src/engine/product/useSafeInsets.ts");
const spec = loadTsModule("src/components/lab-vitaminas/vitaminasProductSpec.ts");
const paths = loadTsModule("src/components/lab-vitaminas/vitaminasPosePaths.ts");
const timeline = loadTsModule("src/components/lab-vitaminas/vitaminasDemoTimeline.ts");

const BOX = new THREE.Box3(new THREE.Vector3(-0.5, 0, -0.5), new THREE.Vector3(0.5, 1.9, 0.5));

function boundsFor(fit, w, h, fov) {
  const cam = new THREE.PerspectiveCamera(fov, w / h, 0.01, 100);
  framing.applyViewOffset(cam, w, h, fit.view);
  cam.position.copy(fit.position);
  cam.lookAt(fit.target);
  cam.updateMatrixWorld(true);
  return framing.projectBounds(framing.boxCorners(BOX), cam);
}

test("fitBoxToView: caixa inteira dentro da área útil e distância mínima", () => {
  const args = { box: BOX, direction: new THREE.Vector3(0, 0.1, 1), fovDeg: 30, width: 1440, height: 900, margin: 0.06 };
  const fit = framing.fitBoxToView(args);
  assert.ok(fit.fits);
  const rect = framing.safeNdcRect(1440, 900, framing.ZERO_INSETS, 0.06);
  const b = boundsFor(fit, 1440, 900, 30);
  assert.ok(b.yMax <= rect.yMax + 1e-3 && b.yMin >= rect.yMin - 1e-3 && b.xMax <= rect.xMax + 1e-3 && b.xMin >= rect.xMin - 1e-3);
  assert.ok(Math.abs(b.yMax - rect.yMax) < 0.02 || Math.abs(b.yMin - rect.yMin) < 0.02, "deve encostar na margem (não encolher à toa)");
});

test("fitBoxToView: interface sobreposta e tela vertical afastam a câmera", () => {
  const base = { box: BOX, direction: new THREE.Vector3(0, 0.1, 1), fovDeg: 30, margin: 0.06 };
  const wide = framing.fitBoxToView({ ...base, width: 1440, height: 900 });
  assert.ok(framing.fitBoxToView({ ...base, width: 360, height: 800 }).distance > wide.distance * 0.9);
  const drawer = framing.fitBoxToView({ ...base, width: 390, height: 700, insets: { top: 60, right: 0, bottom: 300, left: 0 } });
  const tall = framing.fitBoxToView({ ...base, width: 390, height: 700 });
  assert.ok(drawer.distance > tall.distance);
  const b = boundsFor(drawer, 390, 700, 30);
  assert.ok(b.yMin >= 1 - ((700 - 300) / 700) * 2 - 1e-3, "produto acima da gaveta");
  assert.ok(b.yMax <= 1 - (60 / 700) * 2 + 1e-3, "produto abaixo do título");
  assert.ok(Math.abs(drawer.position.y - drawer.target.y) < 0.25 * drawer.distance, "câmera não desce para fugir da gaveta");
  assert.ok(drawer.position.y > 0, "câmera acima do piso");
});

test("computeInsets: painel lateral reserva a direita; gaveta reserva a base; título só no celular", () => {
  const c = new DOMRectLike(0, 0, 1440, 800);
  const side = insetsMod.computeInsets(c, new DOMRectLike(20, 20, 380, 80), new DOMRectLike(1108, 20, 312, 600));
  assert.equal(side.top, 0);
  assert.ok(side.right > 300);
  const m = new DOMRectLike(0, 0, 390, 700);
  const drawer = insetsMod.computeInsets(m, new DOMRectLike(12, 8, 300, 50), new DOMRectLike(0, 400, 390, 300));
  assert.ok(drawer.top > 50 && drawer.bottom >= 300);
});

function DOMRectLike(x, y, w, h) {
  return { left: x, top: y, width: w, height: h, right: x + w, bottom: y + h };
}

test("ProgressDriver: fim, recomeço, inversão, retorno e trava", () => {
  const d = new ProgressDriver(1);
  d.play();
  for (let i = 0; i < 80; i++) d.step(0.02);
  assert.equal(d.t, 1);
  assert.equal(d.mode, "pause");
  d.play();
  assert.equal(d.t, 0, "Reproduzir após 100% recomeça");
  d.step(0.25);
  d.reverse();
  for (let i = 0; i < 40; i++) d.step(0.02);
  assert.equal(d.t, 0);
  d.setProgress(0.5);
  d.stop();
  assert.equal(d.mode, "rewind");
  for (let i = 0; i < 100; i++) d.step(0.02);
  assert.equal(d.t, 0);
  assert.equal(d.mode, "idle");
  d.play();
  d.step(0.1, false);
  assert.equal(d.t, 0, "gate = false segura o avanço");
});

test("progressPercent e rótulos usam a mesma tabela da animação", () => {
  assert.equal(pose.progressPercent(0), 0);
  assert.equal(pose.progressPercent(0.003), 1);
  assert.equal(pose.progressPercent(0.997), 99);
  assert.equal(pose.progressPercent(1), 100);
  spec.DEMO_STAGES.forEach((s, i) => {
    const label = timeline.getDemoStageLabel((s.from + s.to) / 2);
    assert.ok(label.startsWith(String(i + 1).padStart(2, "0")), label);
  });
});

test("janelas: gomas saem depois da tampa afastada e voltam antes de ela retornar", () => {
  const T = spec.DEMO_TIMING;
  const last = (spec.HERO_GUMMY_COUNT - 1) * T.stagger;
  assert.ok(T.exitRise >= T.lidOpen[1], "saída após a tampa terminar de se afastar");
  assert.ok(T.returnDrop + T.returnSpan + last < T.lidClose[0], "retorno antes de a tampa voltar");
});

function fakeProduct() {
  const mk = (name, geo, pos = [0, 0, 0]) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial()); m.name = name; m.position.set(...pos); return m; };
  const root = new THREE.Group(); root.name = "Produto_S_Tarif_Root";
  const jar = new THREE.Group(); jar.name = "Pivot_Frasco_Vidro"; root.add(jar);
  const glassGeo = new THREE.CylinderGeometry(0.414, 0.414, 1.22, 24); glassGeo.translate(0, 0.613, 0);
  jar.add(mk("Frasco_Vidro", glassGeo));
  const lidPivot = new THREE.Group(); lidPivot.name = "Pivot_Tampa_Rosca"; lidPivot.position.set(0, 1.044, 0); jar.add(lidPivot);
  const lidGeo = new THREE.CylinderGeometry(0.384, 0.384, 0.35, 24); lidGeo.translate(0, 0.175, 0);
  lidPivot.add(mk("Tampa_Frasco", lidGeo));
  const gg = new THREE.Group(); gg.name = "Grupo_Gomas_Internas"; jar.add(gg);
  for (let i = 0; i < 20; i++) {
    const a = i * 2.4, r = 0.08 + (i % 4) * 0.06;
    gg.add(mk(`Goma_${String(i).padStart(3, "0")}`, new THREE.SphereGeometry(0.09, 8, 8), [Math.cos(a) * r, 0.5 + (i % 5) * 0.1, Math.sin(a) * r]));
  }
  const water = new THREE.Group(); water.name = "Grupo_Agua_3D"; root.add(water);
  return root;
}

test("trajetórias: nenhuma goma dentro da tampa em todo o intervalo, ida e volta exatas", () => {
  const root = fakeProduct();
  const refs = paths.captureProductRefs(root);
  const lidMesh = root.getObjectByName("Tampa_Frasco");
  const lidBox = new THREE.Box3(), c = new THREE.Vector3();
  for (let k = 0; k <= 600; k++) {
    pose.restorePoseBase(refs.base);
    timeline.applyDemoPose(refs, k / 600);
    root.updateMatrixWorld(true);
    lidBox.setFromObject(lidMesh);
    for (const p of refs.gummyPaths) {
      p.node.getWorldPosition(c);
      assert.ok(lidBox.distanceToPoint(c) > 0.09, `goma ${p.node.name} dentro da tampa em t=${k / 600}`);
    }
  }
  const snap = () => refs.base.nodes.map((o) => [...o.position.toArray(), o.rotation.x, o.rotation.y, o.rotation.z]).flat();
  pose.restorePoseBase(refs.base);
  const a = snap();
  timeline.applyDemoPose(refs, 0);
  assert.deepEqual(snap(), a, "t = 0 é a pose original");
  pose.restorePoseBase(refs.base);
  timeline.applyDemoPose(refs, 1);
  snap().forEach((v, i) => assert.ok(Math.abs(v - a[i]) < 1e-9, "t = 1 também é a pose original"));
  assert.equal(root.getObjectByName("Grupo_Agua_3D").rotation.z, 0, "água não inclina");
});
