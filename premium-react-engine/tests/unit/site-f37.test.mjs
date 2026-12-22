// Testes unitários da M-F3.7: microinterações reversíveis, curvas de passagem e diretriz de conteúdo (ADR-0036).
import test from "node:test";
import assert from "node:assert/strict";
import { loadTsModule } from "./tsLoaderHelper.mjs";

const story = loadTsModule("src/engine/site/scrollStory.ts");
const site = loadTsModule("src/components/site-vitaminas/siteStory.ts");
const content = loadTsModule("src/components/site-vitaminas/siteContent.ts");
const imp = loadTsModule("src/engine/site/productImpulse.ts");

const allText = (v) => (typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(allText) : v && typeof v === "object" ? Object.values(v).flatMap(allText) : []);
const TEXTS = Object.values(content).flatMap(allText).join(" \n ");

test("Microinteração assenta sozinha e volta exatamente à pose da rolagem", () => {
  imp.kickProduct({ spin: 9, hop: 1.1, wobble: 0.8 });
  let moving = true;
  for (let i = 0; i < 60 * 8 && moving; i++) moving = imp.stepImpulse(1 / 60, false);
  assert.equal(moving, false);
  for (const k of ["spin", "spinV", "hop", "hopV", "wobble"]) assert.equal(imp.impulse[k], 0, k);
});

test("Impulsos limitados e desligados com movimento reduzido", () => {
  for (let i = 0; i < 10; i++) imp.kickProduct({ spin: 9, hop: 3 });
  assert.ok(Math.abs(imp.impulse.spinV) <= 14 && Math.abs(imp.impulse.hopV) <= 3);
  assert.equal(imp.stepImpulse(1 / 60, true), false);
  assert.equal(imp.impulse.spin + imp.impulse.hopV, 0);
});

test("Curvas de passagem: pose exata nas chaves e contínua entre elas", () => {
  for (const keys of [site.DESKTOP_KEYS, site.MOBILE_KEYS]) {
    let prev = null;
    for (let s = 0; s <= 9; s += 0.005) {
      const p = { ...story.sampleStory(keys, s, story.emptyPose()) };
      const lim = { shiftX: 0.08, shiftY: 0.08, az: 1.5, dist: 0.05 * (prev?.dist ?? 1) };
      if (prev) for (const f of Object.keys(lim)) assert.ok(Math.abs(p[f] - prev[f]) < lim[f], `${f} salta em s=${s.toFixed(3)}`);
      prev = p;
    }
  }
});

test("Enquadramento: produto dentro da tela no computador e acima do texto no celular", () => {
  for (const k of site.DESKTOP_KEYS) if (k.at < 8.5) assert.ok(Math.abs(k.pose.shiftX ?? 0) <= 0.36, `shiftX em ${k.at}`);
  for (const k of site.MOBILE_KEYS) if (k.at < 8.5) assert.ok(Math.abs(k.pose.shiftX ?? 0) <= 0.036, `celular centralizado em ${k.at}`);
});

test("Conteúdo comercial: marca S. Tarif, aviso demonstrativo e nenhum assunto técnico (ADR-0036)", () => {
  assert.match(TEXTS, /S\. Tarif/);
  assert.match(TEXTS, /demonstrativ/i);
  const proibidos = /\b(3D|WebGL|three|render|modelag|Blender|shader|GLB|programa[çc]|tecnologia|vidro, cromo|Beauty|Lamari)/i;
  assert.doesNotMatch(TEXTS, proibidos);
  assert.doesNotMatch(TEXTS, /\b(cura|trata|previne|dose diária|mg\b|cl[ií]nic|certificad)/i);
});
