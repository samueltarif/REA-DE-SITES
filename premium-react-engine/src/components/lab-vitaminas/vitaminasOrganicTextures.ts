import * as THREE from "three";

export interface GummySugarSet {
  albedoMap: THREE.Texture;
  normalMap: THREE.Texture;
  ormMap: THREE.Texture;
}

export interface MetalCapSet {
  normalMap: THREE.Texture;
  ormMap: THREE.Texture;
}

let cachedSugar: GummySugarSet | null = null;
let cachedCap: MetalCapSet | null = null;
let cachedGlassNormal: THREE.Texture | null = null;

function loadTex(url: string, srgb: boolean, repeat = 1): THREE.Texture {
  const tex = new THREE.TextureLoader().load(url);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 4;
  return tex;
}

export function getGummyMicroTextures(): GummySugarSet | null {
  if (typeof window === "undefined") return null;
  if (cachedSugar) return cachedSugar;
  cachedSugar = {
    albedoMap: loadTex("/models/s-tarif/textures/goma_sugar_albedo.png", true, 1),
    normalMap: loadTex("/models/s-tarif/textures/goma_sugar_normal.png", false, 1),
    ormMap: loadTex("/models/s-tarif/textures/goma_sugar_orm.png", false, 1),
  };
  return cachedSugar;
}

export function getCapMetalTextures(): MetalCapSet | null {
  if (typeof window === "undefined") return null;
  if (cachedCap) return cachedCap;
  cachedCap = {
    normalMap: loadTex("/models/s-tarif/textures/tampa_metal_normal.png", false, 2),
    ormMap: loadTex("/models/s-tarif/textures/tampa_metal_orm.png", false, 2),
  };
  return cachedCap;
}

export function getGlassMicroNormal(): THREE.Texture | null {
  if (typeof window === "undefined") return null;
  if (!cachedGlassNormal) cachedGlassNormal = loadTex("/models/s-tarif/textures/vidro_micro_normal.png", false, 2);
  return cachedGlassNormal;
}

/**
 * Shader de goma açucarada: combina espalhamento translúcido rubi nas bordas (SSS aproximado)
 * e micro-cintilação discreta dos cristais de açúcar conforme o ângulo da câmera, sem aspecto plástico.
 */
export function injectRubyFresnelRim(
  mat: THREE.MeshPhysicalMaterial,
  rimHex: string,
  power: number,
  strength: number,
): void {
  const rimColor = new THREE.Color(rimHex);
  mat.customProgramCacheKey = () => `s-tarif-sugar-gummy-v3-${rimHex}-${power}-${strength}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: rimColor };
    shader.uniforms.uRimPower = { value: power };
    shader.uniforms.uRimStrength = { value: strength };
    shader.fragmentShader =
      `uniform vec3 uRimColor;\nuniform float uRimPower;\nuniform float uRimStrength;\n` +
      shader.fragmentShader.replace(
        "#include <dithering_fragment>",
        `
        vec3 vDir = normalize(vViewPosition);
        vec3 nDir = normalize(normal);
        float ndotv = clamp(dot(nDir, vDir), 0.0, 1.0);
        float sssRim = pow(1.0 - ndotv, uRimPower);
        float coreWarm = smoothstep(-0.3, 0.9, nDir.y) * 0.25 + 0.75;
        vec3 crystalHalf = normalize(vDir + vec3(0.32, 0.78, 0.44));
        float crystalSpec = pow(clamp(dot(nDir, crystalHalf), 0.0, 1.0), 34.0);
        float sparkleMask = smoothstep(0.45, 0.90, gl_FragColor.r);
        // Véu rosado fosco nas bordas (substitui sheen LUT pesada por custo mínimo)
        gl_FragColor.rgb += uRimColor * (sssRim * uRimStrength * coreWarm);
        gl_FragColor.rgb += vec3(1.0, 0.78, 0.84) * (pow(1.0 - ndotv, 1.4) * 0.14);
        gl_FragColor.rgb += vec3(1.0, 0.88, 0.91) * (crystalSpec * sparkleMask * 0.28);
        #include <dithering_fragment>
        `,
      );
  };
}

export function buildOrganicFruitMaterial(
  mat: THREE.MeshStandardMaterial,
  wireframe: boolean,
): THREE.Material {
  const name = mat.name || "";
  if (name.startsWith("Morango_Polpa_Cortada")) {
    return new THREE.MeshPhysicalMaterial({
      name,
      map: mat.map,
      normalMap: mat.normalMap,
      roughnessMap: mat.roughnessMap,
      color: new THREE.Color("#ffffff"),
      roughness: 0.22,
      clearcoat: 0.48,
      clearcoatRoughness: 0.14,
      sheen: 0.18,
      sheenColor: new THREE.Color("#f06573"),
      envMapIntensity: 0.78,
      wireframe,
    });
  }
  if (name.startsWith("Folha_")) {
    return new THREE.MeshPhysicalMaterial({
      name,
      map: mat.map,
      normalMap: mat.normalMap,
      color: new THREE.Color("#ffffff"),
      roughness: 0.46,
      sheen: 0.30,
      sheenColor: new THREE.Color("#7dc452"),
      sheenRoughness: 0.58,
      clearcoat: 0.18,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.72,
      wireframe,
    });
  }
  if (name.startsWith("Framboesa_")) {
    return new THREE.MeshPhysicalMaterial({
      name,
      color: new THREE.Color("#ffffff"),
      vertexColors: true,
      roughness: 0.40,
      sheen: 0.45,
      sheenColor: new THREE.Color("#eb8ca8"),
      sheenRoughness: 0.55,
      clearcoat: 0.22,
      clearcoatRoughness: 0.26,
      envMapIntensity: 0.68,
      wireframe,
    });
  }
  if (name.startsWith("Morango_Semente")) {
    return new THREE.MeshStandardMaterial({
      name,
      color: new THREE.Color("#e0ab3e"),
      roughness: 0.32,
      envMapIntensity: 0.75,
      wireframe,
    });
  }
  const cloned = mat.clone();
  cloned.wireframe = wireframe;
  if (name.startsWith("Rotulo_")) {
    cloned.envMapIntensity = 1.15;
  } else if (name.startsWith("Morango_")) {
    cloned.vertexColors = true;
    cloned.roughness = 0.24;
    cloned.envMapIntensity = 0.80;
  }
  return cloned;
}
