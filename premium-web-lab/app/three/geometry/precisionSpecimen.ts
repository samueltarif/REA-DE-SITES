import * as THREE from 'three'
import type { StudioEnvPair } from '../lighting/pmremBuilder'
import type { MaterialFactory } from '../materials/materialFactory'
import { cloneMaterialPreset } from '../materials/materialPresets'
import { weldLatheSeamNormals } from './latheNormals'

export type MaterialSpecimenMode = 'swatch' | 'assembly'

export interface MaterialSpecimenHandle {
  group: THREE.Group
  applyPrimaryMaterial: (mat: THREE.MeshPhysicalMaterial) => void
  dispose: () => void
}

/**
 * Builds the turned multi-surface calibration puck used in /lab/material:
 * dome + stepped 45-deg chamfers + cylindrical groove + flat top face.
 */
function createMultiSurfaceSwatchGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.044, 0.0),
    new THREE.Vector2(0.046, 0.002),
    new THREE.Vector2(0.046, 0.012),
    new THREE.Vector2(0.043, 0.015),
    new THREE.Vector2(0.041, 0.015),
    new THREE.Vector2(0.041, 0.022),
    new THREE.Vector2(0.045, 0.025),
    new THREE.Vector2(0.045, 0.036),
    new THREE.Vector2(0.041, 0.04),
    new THREE.Vector2(0.029, 0.04),
    new THREE.Vector2(0.026, 0.044)
  ]
  for (let i = 1; i <= 14; i++) {
    const t = i / 14
    const angle = (t * Math.PI) / 2
    const r = 0.026 * Math.cos(angle)
    const y = 0.044 + 0.016 * Math.sin(angle)
    pts.push(new THREE.Vector2(r, y))
  }
  const segments = 72
  const geo = new THREE.LatheGeometry(pts, segments, Math.PI, Math.PI * 2)
  weldLatheSeamNormals(geo, segments, pts.length)
  return geo
}

/**
 * Builds Precision Specimen M-01 with either a single multi-surface swatch
 * or a multi-part mechanical collar + hex nut + elastomer seal + chamfered cap.
 */
export function buildMaterialSpecimen(
  mode: MaterialSpecimenMode,
  primaryMaterial: THREE.MeshPhysicalMaterial,
  factory: MaterialFactory,
  envPair: StudioEnvPair | null
): MaterialSpecimenHandle {
  const group = new THREE.Group()
  group.name = 'PrecisionSpecimen_M01'

  const ownedGeometries: THREE.BufferGeometry[] = []
  const secondaryMaterials: THREE.MeshPhysicalMaterial[] = []
  const primaryTargets: THREE.Mesh[] = []

  const coreGeo = createMultiSurfaceSwatchGeometry()
  ownedGeometries.push(coreGeo)
  const coreMesh = new THREE.Mesh(coreGeo, primaryMaterial)
  coreMesh.name = 'Specimen_LathedBody'
  coreMesh.castShadow = true
  coreMesh.receiveShadow = true
  group.add(coreMesh)
  primaryTargets.push(coreMesh)

  if (mode === 'assembly') {
    const brassMat = factory.createMaterial(cloneMaterialPreset('machined-brass'), envPair)
    const rubberMat = factory.createMaterial(cloneMaterialPreset('rubber'), envPair)
    secondaryMaterials.push(brassMat, rubberMat)

    const hexGeo = new THREE.CylinderGeometry(0.019, 0.019, 0.018, 6)
    const sealGeo = new THREE.TorusGeometry(0.0422, 0.0022, 20, 64)
    sealGeo.rotateX(Math.PI / 2)
    const studGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.016, 36)
    ownedGeometries.push(hexGeo, sealGeo, studGeo)

    const hexMesh = new THREE.Mesh(hexGeo, brassMat)
    hexMesh.name = 'Specimen_HexBoss'
    hexMesh.position.y = -0.009
    hexMesh.castShadow = true
    hexMesh.receiveShadow = true

    const sealMesh = new THREE.Mesh(sealGeo, rubberMat)
    sealMesh.name = 'Specimen_ElastomerSeal'
    sealMesh.position.y = 0.0185
    sealMesh.castShadow = true

    const studMesh = new THREE.Mesh(studGeo, brassMat)
    studMesh.name = 'Specimen_ThreadedStub'
    studMesh.position.y = -0.025
    studMesh.castShadow = true

    group.add(hexMesh, sealMesh, studMesh)
  }

  // Flat reference plaque with clean 7 mm physical gap from main turned body
  const flatGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.005, 48)
  ownedGeometries.push(flatGeo)
  const flatMesh = new THREE.Mesh(flatGeo, primaryMaterial)
  flatMesh.name = 'Specimen_FlatReferenceTab'
  flatMesh.position.set(0.072, 0.0025, 0.022)
  flatMesh.castShadow = true
  flatMesh.receiveShadow = true
  group.add(flatMesh)
  primaryTargets.push(flatMesh)

  return {
    group,
    applyPrimaryMaterial: (mat) => {
      for (const mesh of primaryTargets) {
        mesh.material = mat
      }
    },
    dispose: () => {
      for (const geo of ownedGeometries) geo.dispose()
      for (const mat of secondaryMaterials) mat.dispose()
    }
  }
}
