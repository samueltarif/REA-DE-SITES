import test from "node:test";
import assert from "node:assert/strict";
import { loadTsModule } from "./tsLoaderHelper.mjs";

const frost = loadTsModule("src/engine/vfx/cryogenicFrost.ts");
const timeline = loadTsModule("src/components/lab-criogenico/cryoDemoTimeline.ts");

const BASE_MANUAL = {
  openFrac: 0,
  freezeLevel: 0,
  thermalAuto: false,
  cutaway: false,
  exploded: false,
  componentFilter: "todos",
};

test("Sistema criogênico cobre todas as fases térmicas (+20 °C a -196 °C + degelo)", () => {
  assert.equal(frost.THERMAL_STAGES.length, 10, "dez estágios térmicos (M-F4.1)");
  const ambient = frost.evaluateThermalState(0);
  const condense = frost.evaluateThermalState(0.2);
  const frozen = frost.evaluateThermalState(0.95);

  assert.equal(ambient.tempCelsius, 20);
  assert.equal(ambient.freeze, 0);
  assert.ok(condense.condense > 0.4, "condensação deve surgir no início do resfriamento");
  assert.ok(frozen.tempCelsius <= -190, "deve atingir faixa criogênica (-196 °C)");
  assert.ok(frozen.crystals > 0.9 && frozen.mist > 0.85, "cristais e névoa ativos no congelamento máximo");
});

test("Ciclo térmico completo forma gelo, névoa e gotas de degelo na recuperação", () => {
  const peak = frost.evaluateThermalState(0, 0.62);
  const thaw = frost.evaluateThermalState(0, 0.88);
  assert.ok(peak.freeze > 0.8 && peak.mist > 0.5 && peak.meltDrops === 0);
  assert.ok(thaw.meltDrops > 0.45, "degelo deve gerar gotas escorrendo");
  assert.ok(thaw.freeze < peak.freeze && thaw.tempCelsius > peak.tempCelsius);
});

test("Linha do tempo da válvula criogênica é determinística e reversível", () => {
  const N = 200;
  const fwd = [];
  for (let i = 0; i <= N; i++) {
    fwd.push(timeline.evaluateCryoPose(i / N, true, BASE_MANUAL));
  }
  for (let i = N; i >= 0; i--) {
    const rev = timeline.evaluateCryoPose(i / N, true, BASE_MANUAL);
    assert.equal(rev.open, fwd[i].open);
    assert.equal(rev.cutaway, fwd[i].cutaway);
    assert.equal(rev.explode, fwd[i].explode);
    assert.equal(rev.thermal.tempCelsius, fwd[i].thermal.tempCelsius);
  }
  assert.equal(fwd[0].open, 0);
  assert.equal(fwd[N].open, 0);
  assert.equal(fwd[0].cutaway, false);
  assert.equal(fwd[N].explode, 0);

  const flowPhase = timeline.evaluateCryoPose(0.22, true, BASE_MANUAL);
  assert.ok(flowPhase.open > 0.9 && flowPhase.cutaway, "corte longitudinal acompanha abertura com fluxo");
  const expPhase = timeline.evaluateCryoPose(0.83, true, BASE_MANUAL);
  assert.ok(expPhase.explode > 0.9, "vista explodida atinge separação máxima");
});
