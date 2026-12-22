import * as THREE from 'three'
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export interface ScrollCameraChapter {
  id: string
  code: string
  title: string
  description: string
  dirOffset: [number, number, number]
  targetOffset: [number, number, number]
  distanceScale: number
}

export interface CameraKeyframeSample {
  chapterIndex: number
  chapter: ScrollCameraChapter
  position: THREE.Vector3
  target: THREE.Vector3
}

export const CAD_SHOWCASE_CHAPTERS: ScrollCameraChapter[] = [
  {
    id: 'silhouette',
    code: 'CAP. 01',
    title: 'Silhueta Industrial & Escala Real',
    description:
      'Flange paramétrico demonstrativo (180 × 180 × 43 mm) importado do FreeCAD via Blender preservando relação métrica 1:1.',
    dirOffset: [0.82, 0.56, 0.94],
    targetOffset: [0.0, 0.0, 0.0],
    distanceScale: 1.05
  },
  {
    id: 'chamfers',
    code: 'CAP. 02',
    title: 'Macro de Chanfros & Furação',
    description:
      'Aproximação rasante destacando chanfros usinados (2,0 mm externos e 1,0 mm nos 8 furos) capturando luz de recorte.',
    dirOffset: [0.58, 0.24, 0.44],
    targetOffset: [0.36, 0.08, 0.22],
    distanceScale: 0.48
  },
  {
    id: 'seal-face',
    code: 'CAP. 03',
    title: 'Face Elevada & Anel Concêntrico',
    description:
      'Contraste físico entre aço inox escovado da base e aço inox usinado com ranhuras concêntricas na face de vedação.',
    dirOffset: [-0.26, 0.62, 0.42],
    targetOffset: [-0.08, 0.16, 0.06],
    distanceScale: 0.54
  },
  {
    id: 'inspection',
    code: 'CAP. 04',
    title: 'Inspeção Técnica Completa',
    description:
      'Enquadramento superior equilibrado para conferência do furo central (Ø 76 mm), simetria dos 8 furos e reflexos metálicos.',
    dirOffset: [-0.62, 0.92, -0.58],
    targetOffset: [0.0, 0.0, 0.0],
    distanceScale: 1.12
  }
]

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t))
  return c * c * (3 - 2 * c)
}

/**
 * Computes smoothly interpolated 3D camera position and OrbitControls target
 * across editorial scroll chapters in physical metric units.
 */
export function sampleCameraKeyframe(
  progress01: number,
  center: THREE.Vector3,
  baseRadius: number,
  fovDeg = 35,
  aspect = 1.6
): CameraKeyframeSample {
  const clamped = Math.max(0, Math.min(1, progress01))
  const count = CAD_SHOWCASE_CHAPTERS.length
  const scaled = clamped * (count - 1)
  const idxA = Math.min(count - 1, Math.floor(scaled))
  const idxB = Math.min(count - 1, idxA + 1)
  const blend = smoothstep01(scaled - idxA)

  const chA = CAD_SHOWCASE_CHAPTERS[idxA]!
  const chB = CAD_SHOWCASE_CHAPTERS[idxB]!

  const baseDist = (baseRadius / Math.sin(THREE.MathUtils.degToRad(fovDeg * 0.5))) * 1.15
  const aspectPad = aspect < 0.9 ? Math.min(1.55, 0.95 / Math.max(0.35, aspect)) : 1.0

  const dirA = new THREE.Vector3(...chA.dirOffset).normalize()
  const dirB = new THREE.Vector3(...chB.dirOffset).normalize()
  const dir = dirA.lerp(dirB, blend).normalize()

  const distScale = THREE.MathUtils.lerp(chA.distanceScale, chB.distanceScale, blend)
  const targetOffset = new THREE.Vector3(...chA.targetOffset).lerp(
    new THREE.Vector3(...chB.targetOffset),
    blend
  )

  const target = center.clone().addScaledVector(targetOffset, baseRadius)
  const position = target.clone().addScaledVector(dir, baseDist * distScale * aspectPad)
  const nearestIdx = blend >= 0.5 ? idxB : idxA

  return {
    chapterIndex: nearestIdx,
    chapter: CAD_SHOWCASE_CHAPTERS[nearestIdx]!,
    position,
    target
  }
}

export function applyScrollCameraPose(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  progress01: number,
  center: THREE.Vector3,
  baseRadius: number
): CameraKeyframeSample {
  const sample = sampleCameraKeyframe(progress01, center, baseRadius, camera.fov, camera.aspect)
  camera.position.copy(sample.position)
  controls.target.copy(sample.target)
  controls.update()
  return sample
}
