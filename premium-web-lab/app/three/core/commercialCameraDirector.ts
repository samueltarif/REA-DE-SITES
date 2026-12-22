import * as THREE from 'three'
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export interface CommercialChapter {
  id: string
  code: string
  eyebrow: string
  title: string
  summary: string
  highlights: string[]
  dirOffset: [number, number, number]
  targetOffset: [number, number, number]
  distanceScale: number
  explode: number
  cutaway: number
  openRatio: number
  water: boolean
  gas: boolean
  vapor: boolean
}

export const COMMERCIAL_CHAPTERS: CommercialChapter[] = [
  {
    id: 'hero',
    code: '01',
    eyebrow: 'SÉRIE V-08 · CONCEITO DEMONSTRATIVO',
    title: 'Engenharia fluida em bronze fundido e inox usinado',
    summary:
      'Conjunto multicomponente de 9 peças físicas modelado com pivôs coaxiais reais, chanfros usinados e resposta luminosa calibrada em tempo real.',
    highlights: ['9 componentes independentes', 'Escala métrica real 1:1', 'Sem certificação normativa'],
    dirOffset: [0.62, 0.36, 0.96],
    targetOffset: [0.0, 0.04, 0.0],
    distanceScale: 1.08,
    explode: 0,
    cutaway: 0,
    openRatio: 1,
    water: false,
    gas: false,
    vapor: false
  },
  {
    id: 'assembly',
    code: '02',
    eyebrow: 'ARQUITETURA DE MONTAGEM',
    title: 'Desmontagem sequencial sem colisão entre peças',
    summary:
      'Estágios escalonados liberam contra-flanges, alavanca, tampa frontal e castelo antes da remoção da esfera obturadora e anéis de vedação.',
    highlights: ['Explosão reversível contínua', 'Pivôs individuais preservados', 'Seleção por componente'],
    dirOffset: [0.82, 0.50, 0.92],
    targetOffset: [0.0, 0.56, 0.0],
    distanceScale: 1.82,
    explode: 0.95,
    cutaway: 0.25,
    openRatio: 0.85,
    water: false,
    gas: false,
    vapor: false
  },
  {
    id: 'water',
    code: '03',
    eyebrow: 'VFX · DINÂMICA DE LÍQUIDOS',
    title: 'Corte interno com passagem contínua de água e bolhas',
    summary:
      'A tampa frontal desliza expondo a câmara em bronze enquanto um shader GLSL com Fresnel e microbolhas acompanha a abertura de 0% a 100%.',
    highlights: ['Oclusão real por sólidos', 'Shader GLSL transparente', 'Bloqueio sincronizado à esfera'],
    dirOffset: [0.24, 0.18, 0.96],
    targetOffset: [0.0, 0.04, 0.0],
    distanceScale: 1.02,
    explode: 0,
    cutaway: 1.0,
    openRatio: 1.0,
    water: true,
    gas: false,
    vapor: false
  },
  {
    id: 'gas-vapor',
    code: '04',
    eyebrow: 'VFX · REPRESENTAÇÃO ILUSTRATIVA',
    title: 'Escoamento de gás e pluma de condensação em tempo real',
    summary:
      'Linhas de corrente pulsantes, partículas gaussianas e névoa ascendente ilustram direção e densidade do escoamento (visualização ilustrativa, não CFD).',
    highlights: ['Partículas procedurais', 'Controle de densidade', 'Névoa reutilizável'],
    dirOffset: [-0.32, 0.22, 0.95],
    targetOffset: [0.05, 0.05, 0.0],
    distanceScale: 1.06,
    explode: 0,
    cutaway: 0.92,
    openRatio: 0.88,
    water: false,
    gas: true,
    vapor: true
  },
  {
    id: 'cta',
    code: '05',
    eyebrow: 'ESPECIFICAÇÃO E CONTATO',
    title: 'Pronta para catálogos industriais e experiências sob medida',
    summary:
      'Motor modular desacoplado sobre Three.js e Nuxt 4, com níveis adaptativos de qualidade, navegação por teclado e fallback acessível.',
    highlights: ['Pipeline FreeCAD + Blender', 'Compatível desktop e mobile', 'Sem vídeos substitutos'],
    dirOffset: [0.58, 0.36, 0.90],
    targetOffset: [0.0, 0.06, 0.0],
    distanceScale: 1.08,
    explode: 0.22,
    cutaway: 0.65,
    openRatio: 1.0,
    water: true,
    gas: false,
    vapor: true
  }
]

function smooth01(t: number): number {
  const c = Math.max(0, Math.min(1, t))
  return c * c * (3 - 2 * c)
}

export interface CommercialStageSample {
  chapterIndex: number
  chapter: CommercialChapter
  position: THREE.Vector3
  target: THREE.Vector3
  explode: number
  cutaway: number
  openRatio: number
}

export function sampleCommercialStage(
  progress01: number,
  center: THREE.Vector3,
  radius: number,
  fovDeg = 35,
  aspect = 1.6
): CommercialStageSample {
  const clamped = Math.max(0, Math.min(1, progress01))
  const total = COMMERCIAL_CHAPTERS.length
  const scaled = clamped * (total - 1)
  const iA = Math.min(total - 1, Math.floor(scaled))
  const iB = Math.min(total - 1, iA + 1)
  const blend = smooth01(scaled - iA)
  const a = COMMERCIAL_CHAPTERS[iA]!
  const b = COMMERCIAL_CHAPTERS[iB]!

  const distBase = (radius / Math.sin(THREE.MathUtils.degToRad(fovDeg * 0.5))) * 1.15
  const aspectPad = aspect < 0.9 ? Math.min(1.5, 0.95 / Math.max(0.35, aspect)) : 1.0
  const dir = new THREE.Vector3(...a.dirOffset).normalize().lerp(new THREE.Vector3(...b.dirOffset).normalize(), blend).normalize()
  const dist = THREE.MathUtils.lerp(a.distanceScale, b.distanceScale, blend) * distBase * aspectPad

  const target = center.clone().addScaledVector(
    new THREE.Vector3(...a.targetOffset).lerp(new THREE.Vector3(...b.targetOffset), blend),
    radius
  )
  const position = target.clone().addScaledVector(dir, dist)
  const activeIdx = blend >= 0.5 ? iB : iA

  return {
    chapterIndex: activeIdx,
    chapter: COMMERCIAL_CHAPTERS[activeIdx]!,
    position,
    target,
    explode: THREE.MathUtils.lerp(a.explode, b.explode, blend),
    cutaway: THREE.MathUtils.lerp(a.cutaway, b.cutaway, blend),
    openRatio: THREE.MathUtils.lerp(a.openRatio, b.openRatio, blend)
  }
}

export function applyCommercialCamera(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  sample: CommercialStageSample
): void {
  camera.position.copy(sample.position)
  controls.target.copy(sample.target)
  controls.update()
}
