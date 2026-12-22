<script setup lang="ts">
import * as THREE from 'three'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import StudioTopBar from '~/components/studio/StudioTopBar.vue'
import StudioViewport from '~/components/studio/StudioViewport.client.vue'
import { useLabEngine } from '~/composables/useLabEngine'
import { useLenisScroll } from '~/composables/useLenis'
import {
  applyScrollCameraPose,
  CAD_SHOWCASE_CHAPTERS
} from '~/three/core/scrollCameraDirector'
import { disposeSubtree } from '~/three/core/resourceRegistry'
import type { StudioEngine } from '~/three/core/studioEngine'
import type { BoundsMm, CameraViewPreset, InspectionMode, MaterialPresetId, StudioPresetId } from '~/three/core/types'
import { InspectionController, measureBoundsMm } from '~/three/geometry/inspectionModes'
import { importGlbFromUrl } from '~/three/loaders/glbImporter'
import {
  buildNamedPresetMaterial,
  describePrimaryMaterial
} from '~/three/materials/materialDebug'
import { MaterialFactory } from '~/three/materials/materialFactory'
import { cloneMaterialPreset } from '~/three/materials/materialPresets'

useLenisScroll()

const {
  engine, telemetry, webglSupported, webglError, contextLost,
  qualityMode, activeStudio, mountCanvas, setQualityMode, setStudioPreset
} = useLabEngine('industrial-dark')

type FinishOption = 'glb-original' | 'brushed-stainless' | 'polished-stainless' | 'machined-brass'
const finishOptions: Array<{ id: FinishOption; label: string }> = [
  { id: 'glb-original', label: 'PBR Exportado (Blender)' },
  { id: 'polished-stainless', label: 'Aço Inox Polido (Lab)' },
  { id: 'brushed-stainless', label: 'Aço Inox Escovado (Lab)' },
  { id: 'machined-brass', label: 'Latão Usinado (Lab)' }
]

const boundsMm = ref<BoundsMm>({ width: 0, height: 0, depth: 0 })
const meshStats = ref({ meshes: 0, vertices: 0, triangles: 0, loadMs: 0, parts: [] as string[] })
const loadError = ref<string | null>(null)
const finishChoice = ref<FinishOption>('glb-original')
const inspectionMode = ref<InspectionMode>('pbr')
const scrollCameraActive = ref(true)
const activeChapterIdx = ref(0)
const materialDebug = ref('PBR Exportado')
const scrollContainerRef = ref<HTMLElement | null>(null)

const inspector = new InspectionController()
const originalGlbMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>()
const modelCenter = new THREE.Vector3(0, 0.0215, 0)
let modelRadius = 0.095
let factory: MaterialFactory | null = null
let overrideMat: THREE.MeshPhysicalMaterial | null = null
let glbGroup: THREE.Group | null = null

function updateCameraFromScroll(): void {
  if (!scrollCameraActive.value || !engine.value || !scrollContainerRef.value) return
  const rect = scrollContainerRef.value.getBoundingClientRect()
  const scrollable = Math.max(1, rect.height - window.innerHeight * 0.72)
  const rawProgress = Math.max(0, Math.min(1, -rect.top / scrollable))
  const sample = applyScrollCameraPose(
    engine.value.cameraRig.camera,
    engine.value.cameraRig.controls,
    rawProgress,
    modelCenter,
    modelRadius
  )
  activeChapterIdx.value = sample.chapterIndex
}

async function handleViewportReady(canvas: HTMLCanvasElement): Promise<void> {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) scrollCameraActive.value = false

  mountCanvas(canvas, async (instance: StudioEngine) => {
    factory = new MaterialFactory(instance.registry)
    instance.cameraRig.controls.addEventListener('start', () => {
      scrollCameraActive.value = false
    })
    try {
      const t0 = performance.now()
      const loaded = await importGlbFromUrl('/models/flange-demo.glb', 'flange-demo.glb')
      const loadMs = Math.round(performance.now() - t0)
      glbGroup = loaded.group
      instance.getSubjectRoot().add(loaded.group)
      boundsMm.value = measureBoundsMm(loaded.group)
      meshStats.value = {
        meshes: loaded.meshCount,
        vertices: loaded.vertexCount,
        triangles: loaded.triangleCount,
        loadMs,
        parts: loaded.partNames
      }
      const box = new THREE.Box3().setFromObject(loaded.group)
      const size = new THREE.Vector3()
      box.getCenter(modelCenter)
      box.getSize(size)
      modelRadius = Math.max(0.05, size.length() * 0.5)
      originalGlbMaterials.clear()
      loaded.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) originalGlbMaterials.set(obj, obj.material)
      })
      inspector.captureOriginals(loaded.group, true)
      materialDebug.value = describePrimaryMaterial(loaded.group)
      instance.focusSubject(true)
      if (scrollCameraActive.value) updateCameraFromScroll()
    } catch (err) {
      loadError.value = err instanceof Error ? err.message : 'Falha ao carregar /models/flange-demo.glb'
    }
  })
}

function setFinish(choice: FinishOption): void {
  finishChoice.value = choice
  if (!glbGroup || !engine.value || !factory) return
  inspector.applyMode(glbGroup, 'pbr')
  if (choice === 'glb-original') {
    for (const [mesh, mat] of originalGlbMaterials.entries()) {
      mesh.material = mat
    }
    inspector.captureOriginals(glbGroup, true)
  } else {
    overrideMat?.dispose()
    overrideMat = buildNamedPresetMaterial(
      factory,
      choice as MaterialPresetId,
      engine.value.lighting.getEnvironmentPair()
    )
    glbGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) obj.material = overrideMat!
    })
    inspector.captureOriginals(glbGroup, true)
  }
  inspector.applyMode(glbGroup, inspectionMode.value)
  materialDebug.value = describePrimaryMaterial(glbGroup)
}

function setMode(mode: InspectionMode): void {
  inspectionMode.value = mode
  if (glbGroup) inspector.applyMode(glbGroup, mode)
  materialDebug.value = describePrimaryMaterial(glbGroup)
}

function setStudio(id: StudioPresetId): void {
  setStudioPreset(id)
  if (finishChoice.value !== 'glb-original' && overrideMat && engine.value && factory) {
    const spec = cloneMaterialPreset(finishChoice.value as MaterialPresetId)
    factory.applySpec(overrideMat, spec, engine.value.lighting.getEnvironmentPair())
  }
  materialDebug.value = describePrimaryMaterial(glbGroup)
}

function setCamera(preset: CameraViewPreset): void {
  scrollCameraActive.value = false
  engine.value?.setCameraPreset(preset)
}

function focusChapter(index: number): void {
  activeChapterIdx.value = index
  scrollCameraActive.value = true
  const progress = index / Math.max(1, CAD_SHOWCASE_CHAPTERS.length - 1)
  if (engine.value) {
    applyScrollCameraPose(
      engine.value.cameraRig.camera,
      engine.value.cameraRig.controls,
      progress,
      modelCenter,
      modelRadius
    )
  }
}

onMounted(() => {
  window.addEventListener('scroll', updateCameraFromScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateCameraFromScroll)
  if (glbGroup) {
    inspector.dispose(glbGroup)
    for (const [mesh, mat] of originalGlbMaterials.entries()) {
      mesh.material = mat
    }
    originalGlbMaterials.clear()
    disposeSubtree(glbGroup)
    glbGroup = null
  }
  overrideMat?.dispose()
})
</script>

<template>
  <div class="flex min-h-screen flex-col overflow-x-hidden bg-studio-bg text-studio-ink">
    <StudioTopBar
      :telemetry="telemetry"
      :quality-mode="qualityMode"
      @update:quality-mode="setQualityMode"
    />

    <main ref="scrollContainerRef" class="grid flex-1 min-w-0 lg:grid-cols-[1fr_410px]">
      <section class="relative h-[54vh] min-h-[340px] min-w-0 border-b border-studio-border bg-studio-bg lg:sticky lg:top-0 lg:h-[calc(100vh-44px)] lg:border-b-0 lg:border-r">
        <ClientOnly>
          <StudioViewport
            hud-label="CAD // FLANGE DEMO (GLB)"
            :webgl-supported="webglSupported"
            :webgl-error="webglError"
            :context-lost="contextLost"
            show-camera-bar
            @ready="handleViewportReady"
            @camera-preset="setCamera"
          />
          <template #fallback>
            <div class="h-full w-full bg-studio-bg" />
          </template>
        </ClientOnly>

        <div
          data-testid="active-chapter-badge"
          class="pointer-events-none absolute right-3 top-3 border border-studio-border bg-studio-panel/90 px-2.5 py-1 font-mono text-[10px] text-studio-accent"
        >
          {{ CAD_SHOWCASE_CHAPTERS[activeChapterIdx]?.code }} ·
          {{ scrollCameraActive ? 'Câmera Scroll 3D' : 'Órbita Livre' }}
        </div>

        <p
          v-if="loadError"
          data-testid="glb-load-error"
          class="absolute inset-x-4 bottom-14 border border-red-500/70 bg-studio-panel/95 px-3 py-2 font-mono text-xs text-red-300"
        >
          {{ loadError }}
        </p>
      </section>

      <aside class="flex min-w-0 flex-col gap-6 bg-studio-panel p-4 sm:p-5">
        <header class="border-b border-studio-border pb-4">
          <p class="font-mono text-[10px] uppercase tracking-[0.18em] text-studio-accent">
            Pipeline CAD-to-Web Validado
          </p>
          <h1 class="mt-1.5 text-xl font-medium tracking-tight text-studio-ink">
            Flange Industrial Demonstrativo
          </h1>
          <p class="mt-2 text-xs leading-relaxed text-studio-muted">
            Peça fictícia paramétrica gerada no FreeCAD 26.3, processada em Blender 5.3.1
            com normais suavizadas, UVs e mapas PBR metálicos embutidos. Sem certificação industrial.
          </p>
        </header>

        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="font-mono text-[10px] uppercase tracking-[0.14em] text-studio-muted">
              Controle de Câmera
            </span>
            <button
              type="button"
              data-testid="toggle-scroll-camera"
              class="border px-2 py-0.5 font-mono text-[10px] transition-colors"
              :class="scrollCameraActive ? 'border-studio-accent text-studio-ink' : 'border-studio-border text-studio-muted'"
              @click="scrollCameraActive = !scrollCameraActive; if (scrollCameraActive) updateCameraFromScroll()"
            >
              {{ scrollCameraActive ? 'Modo Scroll Ativo' : 'Ativar Câmera Scroll' }}
            </button>
          </div>

          <div class="grid grid-cols-3 gap-1">
            <button
              v-for="st in ([
                { id: 'industrial-dark', label: 'Escuro' },
                { id: 'industrial-light', label: 'Claro' },
                { id: 'technical-neutral', label: 'Neutro' }
              ] as const)"
              :key="st.id"
              type="button"
              :data-testid="`showcase-studio-${st.id}`"
              class="border px-2 py-1 font-mono text-[10px]"
              :class="activeStudio === st.id ? 'border-studio-accent bg-studio-hover text-studio-ink' : 'border-studio-border text-studio-muted'"
              @click="setStudio(st.id)"
            >
              {{ st.label }}
            </button>
          </div>
        </div>

        <div class="space-y-2 border-t border-studio-border pt-4">
          <p class="font-mono text-[10px] uppercase tracking-[0.14em] text-studio-muted">
            Acabamento Superficial PBR
          </p>
          <div class="grid grid-cols-2 gap-1.5">
            <button
              v-for="opt in finishOptions"
              :key="opt.id"
              type="button"
              :data-testid="`finish-${opt.id}`"
              class="border px-2.5 py-1.5 text-left font-mono text-[10px] transition-colors"
              :class="finishChoice === opt.id ? 'border-studio-accent bg-studio-hover text-studio-ink' : 'border-studio-border bg-studio-bg text-studio-muted'"
              @click="setFinish(opt.id)"
            >
              {{ opt.label }}
            </button>
          </div>

          <div class="grid grid-cols-4 gap-1 pt-1">
            <button
              v-for="m in ([
                { id: 'pbr', label: 'PBR' },
                { id: 'wireframe', label: 'Wire' },
                { id: 'blueprint', label: 'Blue' },
                { id: 'normals', label: 'Norm' }
              ] as const)"
              :key="m.id"
              type="button"
              class="border px-1.5 py-1 font-mono text-[10px]"
              :class="inspectionMode === m.id ? 'border-studio-accent text-studio-ink' : 'border-studio-border text-studio-muted'"
              @click="setMode(m.id)"
            >
              {{ m.label }}
            </button>
          </div>
          <p data-testid="active-material-debug" class="pt-1 font-mono text-[10px] text-studio-muted">
            {{ materialDebug }}
          </p>
        </div>

        <div data-testid="cad-bounds-mm" class="grid grid-cols-3 gap-1.5 border-t border-studio-border pt-4 font-mono text-[11px] tabular-nums">
          <div class="border border-studio-border bg-studio-bg p-2">
            <span class="block text-[9px] text-studio-muted">LARGURA (X)</span>
            <span>{{ boundsMm.width }} mm</span>
          </div>
          <div class="border border-studio-border bg-studio-bg p-2">
            <span class="block text-[9px] text-studio-muted">ALTURA (Y)</span>
            <span>{{ boundsMm.height }} mm</span>
          </div>
          <div class="border border-studio-border bg-studio-bg p-2">
            <span class="block text-[9px] text-studio-muted">PROF. (Z)</span>
            <span>{{ boundsMm.depth }} mm</span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-1.5 font-mono text-[10px] text-studio-muted">
          <div class="border border-studio-border bg-studio-bg p-2">
            Malhas: <strong class="text-studio-ink">{{ meshStats.meshes }}</strong> ·
            Tris: <strong class="text-studio-ink">{{ meshStats.triangles.toLocaleString('pt-BR') }}</strong>
          </div>
          <div class="border border-studio-border bg-studio-bg p-2">
            Vértices: <strong class="text-studio-ink">{{ meshStats.vertices.toLocaleString('pt-BR') }}</strong> ·
            Load: <strong class="text-studio-ink">{{ meshStats.loadMs }} ms</strong>
          </div>
        </div>

        <div class="space-y-4 border-t border-studio-border pt-4">
          <p class="font-mono text-[10px] uppercase tracking-[0.14em] text-studio-accent">
            Capítulos 3D Sincronizados ao Scroll
          </p>
          <article
            v-for="(chapter, idx) in CAD_SHOWCASE_CHAPTERS"
            :key="chapter.id"
            :data-testid="`chapter-card-${idx}`"
            class="cursor-pointer border p-4 transition-colors"
            :class="activeChapterIdx === idx ? 'border-studio-accent bg-studio-hover' : 'border-studio-border bg-studio-bg hover:border-studio-muted'"
            @click="focusChapter(idx)"
          >
            <p class="font-mono text-[10px] tracking-[0.16em] text-studio-accent">{{ chapter.code }}</p>
            <h2 class="mt-1 text-sm font-medium text-studio-ink">{{ chapter.title }}</h2>
            <p class="mt-2 min-h-[72px] text-xs leading-relaxed text-studio-muted">{{ chapter.description }}</p>
          </article>
        </div>
      </aside>
    </main>
  </div>
</template>
