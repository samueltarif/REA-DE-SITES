// Testes unitários do roteiro de rolagem do site (M-F3.6): interpolação, reversibilidade e enquadramento.
import test from "node:test";
import assert from "node:assert/strict";
import { loadTsModule } from "./tsLoaderHelper.mjs";

const story = loadTsModule("src/engine/site/scrollStory.ts");
const site = loadTsModule("src/components/site-vitaminas/siteStory.ts");
const content = loadTsModule("src/components/site-vitaminas/siteContent.ts");
const at = (keys, s) => ({ ...story.sampleStory(keys, s, story.emptyPose()) });
const near = (a, b, msg) => {
  for (const f of story.POSE_FIELDS) assert.ok(Math.abs(a[f] - b[f]) < 1e-9, `${msg ?? ""} ${f}: ${a[f]} x ${b[f]}`);
};

test("Chaves em ordem crescente e uma seção por índice", () => {
  for (const keys of [site.DESKTOP_KEYS, site.MOBILE_KEYS]) {
    for (let i = 1; i < keys.length; i++) assert.ok(keys[i].at > keys[i - 1].at);
    assert.equal(keys[0].at, 0);
    assert.ok(keys[keys.length - 1].at >= content.SECTION_IDS.length - 1);
  }
});

test("Pose exata nas chaves e saturação nas pontas", () => {
  const k = site.DESKTOP_KEYS;
  for (const key of k) near(at(k, key.at), key.pose, `s=${key.at}`);
  assert.deepEqual(at(k, -3), k[0].pose);
  assert.deepEqual(at(k, 99), k[k.length - 1].pose);
});

test("Reversível e determinística: ida e volta dão a mesma pose em cada s", () => {
  const k = site.DESKTOP_KEYS;
  const n = 180;
  const ida = [];
  for (let i = 0; i <= n; i++) ida.push(at(k, (i * 9) / n));
  // Volta em ordem inversa, reutilizando o mesmo objeto de saída (como a cena faz a cada quadro).
  const out = story.emptyPose();
  for (let i = n; i >= 0; i--) near(story.sampleStory(k, (i * 9) / n, out), ida[i], `i=${i}`);
});

test("Linha do tempo do produto: fechado no início e no fim, suspensa sem iniciar o retorno", () => {
  const k = site.DESKTOP_KEYS;
  assert.equal(at(k, 0).t, 0);
  assert.equal(at(k, 1.9).t, 0);
  assert.ok(at(k, 2.62).t > 0.5);
  for (let s = 2.62; s <= 5.32; s += 0.01) assert.ok(at(k, s).t <= 0.58 + 1e-9, `t em s=${s}`);
  assert.equal(at(k, 6).t, 1);
  assert.equal(at(k, 8.7).t, 1);
  let prev = -1;
  for (let s = 0; s <= 9; s += 0.01) {
    const t = at(k, s).t;
    assert.ok(t >= prev - 1e-12, "t não volta para trás ao avançar a rolagem");
    prev = t;
  }
});

test("Celular: produto centralizado na horizontal e distância maior que no computador", () => {
  site.MOBILE_KEYS.forEach((m, i) => {
    assert.ok(Math.abs(m.pose.shiftX) <= 0.04);
    assert.ok(m.pose.dist > site.DESKTOP_KEYS[i].pose.dist);
  });
});

test("Posição de história a partir da rolagem", () => {
  const tops = [0, 900, 1800];
  const hs = [900, 900, 2700];
  assert.equal(story.storyPositionFromScroll(0, tops, hs), 0);
  assert.equal(story.storyPositionFromScroll(450, tops, hs), 0.5);
  assert.equal(story.storyPositionFromScroll(900, tops, hs), 1);
  assert.equal(story.storyPositionFromScroll(1800 + 1350, tops, hs), 2.5);
  assert.equal(story.storyPositionFromScroll(99999, tops, hs), 3);
});

test("Preços demonstrativos formatados em reais (pt-BR)", () => {
  assert.equal(content.formatBRL(89.9).replace(/\s/g, " "), "R$ 89,90");
  assert.equal(content.formatBRL(239.7).replace(/\s/g, " "), "R$ 239,70");
});
