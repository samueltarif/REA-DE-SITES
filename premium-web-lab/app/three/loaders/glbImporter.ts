import * as THREE from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export interface ImportedGlbResult {
  group: THREE.Group
  fileName: string
  meshCount: number
  vertexCount: number
  triangleCount: number
  materialNames: string[]
  partNames: string[]
  normalizedScaleNote: string
}

function collectModelMetrics(root: THREE.Group) {
  let meshCount = 0
  let vertexCount = 0
  let triangleCount = 0
  const materials = new Set<string>()
  const partNames: string[] = []

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return
    meshCount += 1
    partNames.push(obj.name || `Part_${meshCount}`)
    obj.castShadow = true
    obj.receiveShadow = true

    const pos = obj.geometry.attributes.position
    if (pos) vertexCount += pos.count
    if (obj.geometry.index) {
      triangleCount += Math.floor(obj.geometry.index.count / 3)
    } else if (pos) {
      triangleCount += Math.floor(pos.count / 3)
    }

    const matList = Array.isArray(obj.material) ? obj.material : [obj.material]
    for (const mat of matList) {
      if (mat?.name) materials.add(mat.name)
    }
  })

  return { meshCount, vertexCount, triangleCount, materialNames: [...materials], partNames }
}

async function loadGlbSource(url: string, displayName: string): Promise<ImportedGlbResult> {
  const loader = new GLTFLoader()
  loader.setMeshoptDecoder(MeshoptDecoder)
  const draco = new DRACOLoader()
  draco.setDecoderPath('/draco/')
  loader.setDRACOLoader(draco)

  try {
    const gltf = await loader.loadAsync(url)
    const root = gltf.scene || new THREE.Group()
    root.name = displayName

    const metrics = collectModelMetrics(root)
    const box = new THREE.Box3().setFromObject(root)
    if (!box.isEmpty()) {
      const center = new THREE.Vector3()
      box.getCenter(center)
      root.position.x -= center.x
      root.position.z -= center.z
      root.position.y -= box.min.y
    }

    return {
      group: root,
      fileName: displayName,
      ...metrics,
      normalizedScaleNote: 'Escala física preservada (1 unidade = 1 metro); base alinhada em Y=0.'
    }
  } finally {
    draco.dispose()
  }
}

/**
 * Loads user-provided local GLB/GLTF files with Meshopt and optional Draco support.
 */
export async function importLocalGlbFile(file: File): Promise<ImportedGlbResult> {
  const objectUrl = URL.createObjectURL(file)
  try {
    return await loadGlbSource(objectUrl, file.name)
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

/**
 * Loads a public or pipeline-generated GLB asset URL while preserving metric scale.
 */
export async function importGlbFromUrl(url: string, displayName?: string): Promise<ImportedGlbResult> {
  const fallbackName = url.split('/').pop() || 'model.glb'
  return loadGlbSource(url, displayName ?? fallbackName)
}
