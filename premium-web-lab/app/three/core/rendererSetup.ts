import * as THREE from 'three'

export interface RendererInitResult {
  renderer: THREE.WebGLRenderer
  width: number
  height: number
}

/**
 * Instantiates WebGLRenderer with single-pass sRGB + NeutralToneMapping and PCFShadowMap.
 */
export function createStudioRenderer(
  canvas: HTMLCanvasElement,
  effectiveDpr: number
): RendererInitResult {
  const width = Math.max(1, canvas.clientWidth || canvas.parentElement?.clientWidth || 640)
  const height = Math.max(1, canvas.clientHeight || canvas.parentElement?.clientHeight || 480)

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false
  })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.info.autoReset = false
  renderer.setPixelRatio(effectiveDpr)
  renderer.setSize(width, height, false)

  return { renderer, width, height }
}

/**
 * Computes container CSS dimensions and syncs WebGLRenderer DPR + backing buffer size.
 */
export function applyCanvasSizeAndDpr(
  renderer: THREE.WebGLRenderer,
  canvas: HTMLCanvasElement,
  dpr: number
): { width: number; height: number } {
  const target = canvas.parentElement ?? canvas
  const width = Math.max(1, canvas.clientWidth || target.clientWidth || 640)
  const height = Math.max(1, canvas.clientHeight || target.clientHeight || 480)
  renderer.setPixelRatio(dpr)
  renderer.setSize(width, height, false)
  return { width, height }
}

const TEXTURE_SLOTS = ['map', 'bumpMap', 'roughnessMap', 'normalMap', 'aoMap'] as const

/**
 * Applies hardware-clamped texture anisotropy across all scene materials
 * so quality levels visibly alter oblique texture sharpness.
 */
export function applySceneTextureAnisotropy(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  desiredAnisotropy: number
): number {
  const maxIso = renderer.capabilities.getMaxAnisotropy()
  const applied = Math.min(Math.max(1, Math.round(desiredAnisotropy)), Math.max(1, maxIso))

  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (!mesh.material) return
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const mat of mats) {
      const record = mat as unknown as Record<string, unknown>
      for (const slot of TEXTURE_SLOTS) {
        const tex = record[slot]
        if (tex instanceof THREE.Texture && tex.anisotropy !== applied) {
          tex.anisotropy = applied
          tex.needsUpdate = true
        }
      }
    }
  })

  return applied
}
