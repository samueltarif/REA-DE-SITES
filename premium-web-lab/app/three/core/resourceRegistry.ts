import * as THREE from 'three'

export interface DisposableResource {
  dispose: () => void
}

/**
 * Tracks GPU resources allocated for a scene/lab so everything can be
 * deterministically released on route change or teardown.
 */
export class ResourceRegistry {
  private readonly geometries = new Set<THREE.BufferGeometry>()
  private readonly materials = new Set<THREE.Material>()
  private readonly textures = new Set<THREE.Texture>()
  private readonly targets = new Set<THREE.WebGLRenderTarget>()
  private readonly extras = new Set<DisposableResource>()

  trackGeometry<T extends THREE.BufferGeometry>(geometry: T): T {
    this.geometries.add(geometry)
    return geometry
  }

  trackMaterial<T extends THREE.Material>(material: T): T {
    this.materials.add(material)
    return material
  }

  trackTexture<T extends THREE.Texture>(texture: T): T {
    this.textures.add(texture)
    return texture
  }

  trackRenderTarget<T extends THREE.WebGLRenderTarget>(target: T): T {
    this.targets.add(target)
    return target
  }

  trackDisposable<T extends DisposableResource>(item: T): T {
    this.extras.add(item)
    return item
  }

  /**
   * Walks an Object3D subtree and registers its geometries, materials and textures.
   */
  trackObjectTree(root: THREE.Object3D): void {
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (mesh.geometry instanceof THREE.BufferGeometry) {
        this.trackGeometry(mesh.geometry)
      }
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : mesh.material
          ? [mesh.material]
          : []
      for (const mat of mats) {
        this.trackMaterial(mat)
        this.trackMaterialTextures(mat)
      }
    })
  }

  private trackMaterialTextures(material: THREE.Material): void {
    const record = material as unknown as Record<string, unknown>
    for (const value of Object.values(record)) {
      if (value instanceof THREE.Texture) {
        this.trackTexture(value)
      }
    }
  }

  stats(): {
    geometries: number
    materials: number
    textures: number
    targets: number
  } {
    return {
      geometries: this.geometries.size,
      materials: this.materials.size,
      textures: this.textures.size,
      targets: this.targets.size
    }
  }

  disposeAll(): void {
    for (const geometry of this.geometries) geometry.dispose()
    for (const material of this.materials) material.dispose()
    for (const texture of this.textures) texture.dispose()
    for (const target of this.targets) target.dispose()
    for (const extra of this.extras) extra.dispose()

    this.geometries.clear()
    this.materials.clear()
    this.textures.clear()
    this.targets.clear()
    this.extras.clear()
  }
}

/**
 * Immediately disposes geometries, materials and owned textures inside an Object3D subtree
 * without waiting for full engine teardown (used when swapping specimens).
 */
export function disposeSubtree(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (mesh.geometry instanceof THREE.BufferGeometry) {
      geometries.add(mesh.geometry)
    }
    if (Array.isArray(mesh.material)) {
      for (const mat of mesh.material) materials.add(mat)
    } else if (mesh.material) {
      materials.add(mesh.material)
    }
  })

  for (const geometry of geometries) geometry.dispose()
  for (const material of materials) material.dispose()
}
