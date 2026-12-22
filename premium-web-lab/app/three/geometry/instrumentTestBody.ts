import * as THREE from 'three'
import type { StudioEnvPair } from '../lighting/pmremBuilder'
import type { MaterialFactory } from '../materials/materialFactory'
import { cloneMaterialPreset } from '../materials/materialPresets'
import { createCalibrationDialTexture } from './dialCanvasTexture'
import { weldLatheSeamNormals } from './latheNormals'
import { buildChamferedHexBossGeometry, buildThreadedStubGeometry } from './threadedFitting'

export interface InstrumentBodyHandle {
  group: THREE.Group
  setIllustrativePressure: (bar: number) => void
  applyOverrideMaterial: (material: THREE.MeshPhysicalMaterial | null) => void
  dispose: () => void
}

function buildChamferedCaseLathe(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, -0.026),
    new THREE.Vector2(0.0468, -0.026),
    new THREE.Vector2(0.0472, -0.0257),
    new THREE.Vector2(0.0493, -0.0236),
    new THREE.Vector2(0.0495, -0.0231),
    new THREE.Vector2(0.0495, 0.0148),
    new THREE.Vector2(0.0513, 0.0173),
    new THREE.Vector2(0.0515, 0.0179),
    new THREE.Vector2(0.0515, 0.0243),
    new THREE.Vector2(0.0492, 0.0265),
    new THREE.Vector2(0.0463, 0.0265),
    new THREE.Vector2(0.0451, 0.0232),
    new THREE.Vector2(0.045, 0.0171),
    new THREE.Vector2(0.0, 0.017)
  ]
  const segments = 128
  const geo = new THREE.LatheGeometry(pts, segments, Math.PI, Math.PI * 2)
  weldLatheSeamNormals(geo, segments, pts.length)
  geo.rotateX(Math.PI / 2)
  return geo
}

function buildNeedleGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(-0.0024, -0.011)
  shape.lineTo(0.0024, -0.011)
  shape.lineTo(0.0007, 0.0365)
  shape.lineTo(-0.0007, 0.0365)
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.0012,
    bevelEnabled: true,
    bevelThickness: 0.00025,
    bevelSize: 0.00025,
    bevelSegments: 2
  })
  geo.computeVertexNormals()
  return geo
}

/**
 * Builds the non-commercial Instrument Calibration Body G-01 (~103 mm x 146.7 mm x 54.2 mm)
 * with 128-seg seam-welded stainless housing, CNC 8-thread brass fitting, chamfered hex nut,
 * crisp matte dial and refractive glass cover.
 */
export function buildInstrumentCalibrationBody(
  factory: MaterialFactory,
  envPair: StudioEnvPair | null
): InstrumentBodyHandle {
  const group = new THREE.Group()
  group.name = 'InstrumentCalibrationBody_G01'

  const brushedMat = factory.createMaterial(cloneMaterialPreset('brushed-stainless'), envPair)
  const polishedMat = factory.createMaterial(cloneMaterialPreset('polished-stainless'), envPair)
  const brassMat = factory.createMaterial(cloneMaterialPreset('machined-brass'), envPair)
  const rubberMat = factory.createMaterial(cloneMaterialPreset('rubber'), envPair)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#e6f2fc',
    metalness: 0,
    roughness: 0.03,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    ior: 1.52,
    reflectivity: 0.95,
    opacity: 0.16,
    transparent: true,
    depthWrite: false,
    envMap: envPair ? envPair.neutral : null,
    envMapIntensity: 0.95
  })
  const needleMat = new THREE.MeshStandardMaterial({ color: '#14171f', metalness: 0.35, roughness: 0.35 })

  const dialTex = createCalibrationDialTexture()
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex ?? undefined,
    color: '#ffffff',
    metalness: 0.0,
    roughness: 0.88,
    envMapIntensity: 0.18
  })

  const geos: THREE.BufferGeometry[] = []
  const originalAssignments = new Map<THREE.Mesh, THREE.Material>()

  const caseGeo = buildChamferedCaseLathe()
  const bezelGeo = new THREE.TorusGeometry(0.0485, 0.0032, 32, 128)
  const dialGeo = new THREE.CircleGeometry(0.0448, 96)
  const glassGeo = new THREE.CylinderGeometry(0.0452, 0.0452, 0.0018, 96)
  glassGeo.rotateX(Math.PI / 2)
  const needleGeo = buildNeedleGeometry()
  const hubGeo = new THREE.CylinderGeometry(0.0042, 0.0048, 0.004, 48)
  hubGeo.rotateX(Math.PI / 2)
  const stemGeo = new THREE.CylinderGeometry(0.0086, 0.0094, 0.018, 64)
  const collarGeo = new THREE.CylinderGeometry(0.0112, 0.0138, 0.0034, 64)
  const hexGeo = buildChamferedHexBossGeometry()
  const threadGeo = buildThreadedStubGeometry()
  const grommetGeo = new THREE.TorusGeometry(0.0105, 0.0022, 24, 64)
  grommetGeo.rotateX(Math.PI / 2)
  geos.push(caseGeo, bezelGeo, dialGeo, glassGeo, needleGeo, hubGeo, stemGeo, collarGeo, hexGeo, threadGeo, grommetGeo)

  const addPart = (name: string, geo: THREE.BufferGeometry, mat: THREE.Material, pos: [number, number, number]) => {
    const mesh = new THREE.Mesh(geo, mat)
    mesh.name = name
    mesh.position.set(...pos)
    mesh.castShadow = true
    mesh.receiveShadow = true
    originalAssignments.set(mesh, mat)
    group.add(mesh)
    return mesh
  }

  addPart('Housing_StainlessCase', caseGeo, brushedMat, [0, 0.095, 0])
  addPart('Bezel_PolishedRing', bezelGeo, polishedMat, [0, 0.095, 0.025])
  const dialMesh = addPart('Dial_CalibrationFace', dialGeo, dialMat, [0, 0.095, 0.0185])
  dialMesh.castShadow = false

  const needlePivot = new THREE.Group()
  needlePivot.name = 'Needle_PivotAssembly'
  needlePivot.position.set(0, 0.095, 0.0205)
  const needleMesh = new THREE.Mesh(needleGeo, needleMat)
  needleMesh.name = 'Needle_Pointer'
  needleMesh.castShadow = true
  const hubMesh = new THREE.Mesh(hubGeo, brassMat)
  hubMesh.name = 'Needle_CenterHub'
  hubMesh.position.z = 0.001
  originalAssignments.set(needleMesh, needleMat)
  originalAssignments.set(hubMesh, brassMat)
  needlePivot.add(needleMesh, hubMesh)
  group.add(needlePivot)

  const glassMesh = addPart('Window_OpticalGlass', glassGeo, glassMat, [0, 0.095, 0.0245])
  glassMesh.castShadow = false

  addPart('Stem_BrassNeck', stemGeo, brassMat, [0, 0.04, 0])
  addPart('Fitting_BrassCollar', collarGeo, brassMat, [0, 0.0325, 0])
  addPart('Fitting_BrassHex', hexGeo, brassMat, [0, 0.024, 0])
  addPart('Fitting_ThreadedStub', threadGeo, brassMat, [0, 0.009, 0])
  addPart('Seal_UpperGrommet', grommetGeo, rubberMat, [0, 0.146, 0])

  const setIllustrativePressure = (bar: number) => {
    const clamped = Math.max(0, Math.min(10, bar))
    needlePivot.rotation.z = THREE.MathUtils.degToRad(135 - (clamped / 10) * 270)
  }
  setIllustrativePressure(4.2)

  return {
    group,
    setIllustrativePressure,
    applyOverrideMaterial: (overrideMat) => {
      for (const [mesh, origMat] of originalAssignments.entries()) {
        if (mesh === dialMesh || mesh === glassMesh) continue
        mesh.material = overrideMat ?? origMat
      }
    },
    dispose: () => {
      for (const geo of geos) geo.dispose()
      for (const mat of [brushedMat, polishedMat, brassMat, rubberMat, glassMat, needleMat, dialMat]) mat.dispose()
      dialTex?.dispose()
    }
  }
}
