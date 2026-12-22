import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { loadTsModule } from "./tsLoaderHelper.mjs";

const materialRegistry = loadTsModule("src/engine/materialRegistry.ts");
const qualityController = loadTsModule("src/engine/qualityController.ts");
const contentAdapter = loadTsModule("src/lib/contentAdapter.ts");

test("configureTextureForRole keeps baseColor in sRGB and PBR maps linear", () => {
  const colorTex = new THREE.Texture();
  materialRegistry.configureTextureForRole(colorTex, "baseColor");
  assert.equal(colorTex.colorSpace, THREE.SRGBColorSpace);
  assert.equal(colorTex.flipY, false);

  const normalTex = new THREE.Texture();
  materialRegistry.configureTextureForRole(normalTex, "normal");
  assert.equal(normalTex.colorSpace, THREE.NoColorSpace);
  assert.equal(normalTex.flipY, false);

  const mrTex = new THREE.Texture();
  materialRegistry.configureTextureForRole(mrTex, "metallicRoughness");
  assert.equal(mrTex.colorSpace, THREE.NoColorSpace);
});

test("validateMaterialTextureColorSpaces detects sRGB normalMap corruption", () => {
  const badNormal = new THREE.Texture();
  badNormal.colorSpace = THREE.SRGBColorSpace;
  const goodColor = new THREE.Texture();
  goodColor.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.MeshStandardMaterial({
    map: goodColor,
    normalMap: badNormal,
  });

  const issues = materialRegistry.validateMaterialTextureColorSpaces(mat);
  assert.equal(issues.length, 1);
  assert.match(issues[0], /normalMap/);

  materialRegistry.configureTextureForRole(badNormal, "normal");
  assert.equal(
    materialRegistry.validateMaterialTextureColorSpaces(mat).length,
    0,
  );
  mat.dispose();
  badNormal.dispose();
  goodColor.dispose();
});

test("qualityController preserves fixed manual modes against adaptive FPS", () => {
  assert.equal(
    qualityController.resolveEffectiveQualityTier("ultra", "economic"),
    "ultra",
  );
  assert.equal(
    qualityController.resolveEffectiveQualityTier("economic", "ultra"),
    "economic",
  );
  assert.equal(
    qualityController.resolveEffectiveQualityTier("high", "economic"),
    "high",
  );
  assert.equal(
    qualityController.resolveEffectiveQualityTier("auto", "economic"),
    "economic",
  );
});

test("qualityController adaptive hysteresis steps down and up properly", () => {
  assert.equal(qualityController.evaluateAdaptiveTier("ultra", 20, false), "high");
  assert.equal(
    qualityController.evaluateAdaptiveTier("high", 15, true),
    "economic",
  );
  assert.equal(
    qualityController.evaluateAdaptiveTier("economic", 60, false),
    "high",
  );
});

test("QUALITY_PROFILES produce real differentiation across tiers", () => {
  const { economic, high, ultra } = qualityController.QUALITY_PROFILES;
  assert.equal(economic.shadows, false);
  assert.equal(high.shadows, true);
  assert.equal(ultra.shadows, true);
  assert.ok(economic.dprRange[1] < high.dprRange[1]);
  assert.ok(high.dprRange[1] < ultra.dprRange[1]);
  assert.ok(economic.particleMultiplier < high.particleMultiplier);
  assert.ok(high.particleMultiplier < ultra.particleMultiplier);
});

test("local content adapter resolves full Fizzi home document offline", async () => {
  assert.equal(contentAdapter.resolveContentSourceMode(), "local");
  const { document, source } = await contentAdapter.getPageDocument("home");
  assert.equal(source, "local");
  assert.equal(document.uid, "home");
  assert.deepEqual(
    document.data.slices.map((s) => s.slice_type),
    ["hero", "sky_dive", "carousel", "alternating_text", "big_text"],
  );
  const heroSlice = document.data.slices[0];
  assert.equal(
    heroSlice.primary.cans_image.url,
    "/images/all-cans-bunched.png",
  );
});

test("registry contains all 5 Fizzi flavors and 5 PBR comparison materials", () => {
  assert.equal(materialRegistry.FIZZI_FLAVORS.length, 5);
  assert.equal(materialRegistry.PBR_COMPARISON_PRESETS.length, 5);
});
