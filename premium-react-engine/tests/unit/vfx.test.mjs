// Testes unitários dos efeitos (M-F3.5): estado dos VFX, ondulações, níveis de qualidade e malha da água.
import test from "node:test";
import assert from "node:assert/strict";
import { loadTsModule } from "./tsLoaderHelper.mjs";

const spec = loadTsModule("src/components/lab-vitaminas/vitaminasVfxSpec.ts");
const ripple = loadTsModule("src/engine/vfx/rippleField.ts");
const quality = loadTsModule("src/engine/vfx/vfxQuality.ts");
const water = loadTsModule("src/engine/vfx/waterSurface.ts");
const { DEMO_DURATION_SEC } = loadTsModule("src/components/lab-vitaminas/vitaminasProductSpec.ts");

const NO_MANUAL = { lid: 0, disperse: 0, explode: 0 };
const KEYS = ["open", "disperse", "surge", "swirl", "stir"];
const stateAt = (t, m = NO_MANUAL) => ({ ...spec.vfxStateAt(t, m, spec.createVfxState()) });
const ripplesAt = (t) => {
  const ages = new Float32Array(ripple.MAX_RIPPLES);
  const amps = new Float32Array(ripple.MAX_RIPPLES);
  const total = ripple.computeRipples(t, spec.RIPPLE_EVENTS, DEMO_DURATION_SEC, spec.RIPPLE_LIFE_T, ages, amps);
  return { total, ages: [...ages], amps: [...amps] };
};

test("VFX em repouso nas extremidades (t = 0 e t = 1)", () => {
  for (const t of [0, 1]) {
    const s = stateAt(t);
    for (const k of KEYS) assert.ok(Math.abs(s[k]) < 1e-9, `${k} em t=${t}: ${s[k]}`);
    assert.equal(ripplesAt(t).total, 0);
  }
});

test("VFX determinísticos e reversíveis: ida e volta produzem o mesmo estado em cada t", () => {
  const N = 400;
  const fwd = [];
  for (let i = 0; i <= N; i++) fwd.push([stateAt(i / N), ripplesAt(i / N)]);
  const out = spec.createVfxState();
  for (let i = N; i >= 0; i--) {
    const s = spec.vfxStateAt(i / N, NO_MANUAL, out);
    for (const k of KEYS) assert.equal(s[k], fwd[i][0][k], `${k} t=${i / N}`);
    assert.deepEqual(ripplesAt(i / N), fwd[i][1]);
  }
});

test("VFX contínuos: sem saltos entre quadros vizinhos (rolagem suave)", () => {
  let prev = stateAt(0);
  let prevR = ripplesAt(0).amps;
  for (let i = 1; i <= 2000; i++) {
    const s = stateAt(i / 2000);
    for (const k of KEYS) assert.ok(Math.abs(s[k] - prev[k]) < 0.02, `${k} salta em t=${i / 2000}`);
    const r = ripplesAt(i / 2000).amps;
    r.forEach((a, j) => assert.ok(Math.abs(a - prevR[j]) < ripple.RIPPLE_AMP_M * 0.25, `onda ${j} salta em t=${i / 2000}`));
    prev = s;
    prevR = r;
  }
});

test("Efeitos sincronizados: abertura, dispersão e recomposição nas etapas certas", () => {
  assert.ok(stateAt(0.2).open > 0.95, "tampa aberta → gotas surgem");
  assert.ok(stateAt(0.5).disperse > 0.95, "gomas suspensas → dispersão máxima");
  assert.ok(stateAt(0.1).disperse < 1e-6, "sem dispersão antes da saída das gomas");
  assert.ok(stateAt(0.92).disperse < 1e-6, "recomposição concluída antes do fechamento");
  assert.ok(ripplesAt(0.71).total > 0, "retorno das gomas agita a água");
  assert.ok(ripplesAt(0.05).total === 0, "água em repouso durante o desenroscar");
});

test("Controles manuais também acionam os efeitos (sem demonstração)", () => {
  const s = stateAt(0, { lid: 1, disperse: 1, explode: 0 });
  assert.ok(s.open === 1 && s.disperse === 1 && s.surge > 0 && s.swirl > 0);
});

test("Ondulações: idades não negativas e amplitudes limitadas", () => {
  for (let i = 0; i <= 500; i++) {
    const r = ripplesAt(i / 500);
    r.ages.forEach((a) => assert.ok(a >= 0));
    r.amps.forEach((a) => assert.ok(a >= 0 && a <= ripple.RIPPLE_AMP_M + 1e-9));
  }
  const last = Math.max(...spec.RIPPLE_EVENTS.map((e) => e.at));
  assert.ok(last + spec.RIPPLE_LIFE_T <= 1, "última onda termina antes de t = 1");
});

test("Níveis de qualidade: dentro da capacidade alocada e crescentes", () => {
  const tiers = ["economic", "high", "ultra"];
  let prev = null;
  for (const t of tiers) {
    for (const compact of [false, true]) {
      const p = quality.resolveVfxProfile(t, compact);
      for (const k of ["droplets", "dust", "bubbles"]) assert.ok(p[k] > 0 && p[k] <= quality.VFX_MAX[k], `${t} ${k}`);
    }
    const p = quality.resolveVfxProfile(t, false);
    if (prev) assert.ok(p.dust > prev.dust && p.droplets > prev.droplets);
    assert.ok(quality.resolveVfxProfile(t, true).dust < p.dust, "celular desenha menos");
    prev = p;
  }
});

test("Malha polar da água: contagem, normais para cima e faces voltadas para cima", () => {
  const g = water.buildPolarWaterGeometry(6.2, 10, 24);
  const pos = g.getAttribute("position");
  assert.equal(pos.count, 1 + 10 * 24);
  const nor = g.getAttribute("normal");
  for (let i = 0; i < nor.count; i++) assert.equal(nor.getY(i), 1);
  const idx = g.getIndex().array;
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]];
    const ux = pos.getX(b) - pos.getX(a), uz = pos.getZ(b) - pos.getZ(a);
    const vx = pos.getX(c) - pos.getX(a), vz = pos.getZ(c) - pos.getZ(a);
    assert.ok(uz * vx - ux * vz > 0, `triângulo ${i / 3} voltado para baixo`);
  }
  g.computeBoundingBox();
  assert.ok(Math.abs(g.boundingBox.max.x - 6.2) < 1e-4);
});

test("Energia de agitação: sobe com o movimento e decai suavemente", () => {
  let e = 0;
  for (let i = 0; i < 30; i++) e = water.dampEnergy(e, 1, 1 / 60);
  assert.ok(e > 0.9);
  const peak = e;
  for (let i = 0; i < 30; i++) e = water.dampEnergy(e, 0, 1 / 60);
  assert.ok(e < peak && e > 0.3, "decai sem corte brusco");
});
