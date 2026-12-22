import test from "node:test";
import assert from "node:assert/strict";
import { loadTsModule } from "./tsLoaderHelper.mjs";

// M-F4.2 — progressão da geada, degelo manual determinístico e sincronização por rolagem.
const frost = loadTsModule("src/engine/vfx/cryogenicFrost.ts");
const timeline = loadTsModule("src/components/lab-criogenico/cryoDemoTimeline.ts");

const MANUAL = { openFrac: 0, freezeLevel: 0, thawLevel: 0, thermalAuto: false, cutaway: false, exploded: false, componentFilter: "todos" };
const pose = (m) => timeline.evaluateCryoPose(0, false, { ...MANUAL, ...m }).thermal;

test("Geada cresce de forma monótona e gradual (25/50/75/100%)", () => {
  const lv = [0, 0.25, 0.5, 0.75, 1].map((f) => frost.evaluateThermalState(f));
  for (let i = 1; i < lv.length; i++) {
    assert.ok(lv[i].freeze >= lv[i - 1].freeze, "cobertura não regride ao congelar");
    assert.ok(lv[i].thick >= lv[i - 1].thick, "espessura não regride ao congelar");
  }
  assert.ok(lv[3].freeze > 0.5 && lv[3].freeze < 0.98, "75% ainda é transição, não o máximo");
  assert.ok(lv[3].thick > 0.2 && lv[3].thick < lv[4].thick, "espessura intermediária em 75%");
  assert.ok(lv[4].freeze > 0.98 && lv[4].thick > 0.98, "100% = camada compacta máxima");
});

test("Região superior permanece mais quente: a frente fria não alcança o topo da extensão", () => {
  assert.ok(frost.evaluateThermalState(1).reach < 0.9);
});

test("Degelo manual é contínuo com o congelamento máximo e termina sem geada", () => {
  const max = pose({ freezeLevel: 1 });
  const thaw0 = pose({ freezeLevel: 1, thawLevel: 0.001 });
  assert.ok(Math.abs(max.freeze - thaw0.freeze) < 0.01 && Math.abs(max.thick - thaw0.thick) < 0.01, "sem salto ao iniciar o degelo");
  const mid = pose({ freezeLevel: 1, thawLevel: 0.5 });
  assert.ok(mid.thaw > 0.3 && mid.meltDrops > 0.3 && mid.freeze < max.freeze, "degelo com gotas e escoamento");
  const end = pose({ freezeLevel: 1, thawLevel: 1 });
  assert.ok(end.thick < 0.06 && end.freeze < 0.1, "geada se desfaz no fim do degelo");
});

test("Estado térmico determinístico e reversível (compatível com ScrollTrigger)", () => {
  for (let k = 0; k <= 100; k++) {
    const t = k / 100;
    const a = frost.evaluateThermalState(0, t), b = frost.evaluateThermalState(0, t);
    assert.deepEqual(a, b);
  }
  let prev = frost.evaluateThermalState(0, 0);
  for (let k = 1; k <= 400; k++) {
    const s = frost.evaluateThermalState(0, k / 400);
    assert.ok(Math.abs(s.freeze - prev.freeze) < 0.03 && Math.abs(s.thick - prev.thick) < 0.03, "sem saltos entre quadros");
    prev = s;
  }
});
