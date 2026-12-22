<script setup lang="ts">
import * as THREE from 'three'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import ExperienceControlsDock from '~/components/commercial/ExperienceControlsDock.vue'
import QuoteDrawerModal from '~/components/commercial/QuoteDrawerModal.vue'
import StudioViewport from '~/components/studio/StudioViewport.client.vue'
import { useLabEngine } from '~/composables/useLabEngine'
import { useLenisScroll } from '~/composables/useLenis'
import { AssemblyEngine } from '~/three/assembly/assemblyEngine'
import type { AssemblyPartInfo, AssemblyPlayMode } from '~/three/assembly/assemblyTypes'
import { VALVE_ASSEMBLY_SPECS } from '~/three/assembly/valveAssemblyManifest'
import { applyCommercialCamera, COMMERCIAL_CHAPTERS, sampleCommercialStage } from '~/three/core/commercialCameraDirector'
import { disposeSubtree } from '~/three/core/resourceRegistry'
import { StudioEngine } from '~/three/core/studioEngine'
import type { CameraViewPreset, QualityMode } from '~/three/core/types'
import { detectWebGLSupport } from '~/three/core/webglCheck'
import { importGlbFromUrl } from '~/three/loaders/glbImporter'
import { VfxManager } from '~/three/vfx/vfxManager'

useLenisScroll()

const { engine, telemetry, webglSupported, webglError, contextLost, qualityMode, mountCanvas, setQualityMode } = useLabEngine('industrial-dark')

const scrollContainerRef = ref<HTMLElement | null>(null)
const activeChapterIdx = ref(0)
const scrollSyncEnabled = ref(true)
const explodeProgress = ref(0)
const openRatio = ref(1)
const cutawayRatio = ref(0)
const playMode = ref<AssemblyPlayMode>('paused')
const waterEnabled = ref(false)
const gasEnabled = ref(false)
const vaporEnabled = ref(false)
const gasDensity = ref(0.8)
const selectedPartId = ref<string | null>(null)
const parts = ref<AssemblyPartInfo[]>([])
const loadError = ref<string | null>(null)
const quoteOpen = ref(false)

const assembly = new AssemblyEngine(VALVE_ASSEMBLY_SPECS)
const vfx = new VfxManager()
const modelCenter = new THREE.Vector3(0, 0.02, 0)
let modelRadius = 0.14
let valveGroup: THREE.Group | null = null

const selectedPart = computed(() => parts.value.find((p) => p.id === selectedPartId.value) ?? null)

function applyStageSample(sample: ReturnType<typeof sampleCommercialStage>): void {
  if (!engine.value) return
  activeChapterIdx.value = sample.chapterIndex
  applyCommercialCamera(engine.value.cameraRig.camera, engine.value.cameraRig.controls, sample)
  explodeProgress.value = sample.explode
  cutawayRatio.value = sample.cutaway
  openRatio.value = sample.openRatio
  waterEnabled.value = sample.chapter.water
  gasEnabled.value = sample.chapter.gas
  vaporEnabled.value = sample.chapter.vapor
  assembly.setExplodeProgress(sample.explode)
  assembly.setCutaway(sample.cutaway)
  assembly.setActuationOpen(sample.openRatio)
}

function syncFromScroll(): void {
  if (!scrollSyncEnabled.value || !engine.value || !scrollContainerRef.value) return
  const rect = scrollContainerRef.value.getBoundingClientRect()
  const maxScroll = Math.max(1, rect.height - window.innerHeight * 0.72)
  const progress = Math.max(0, Math.min(1, -rect.top / maxScroll))
  applyStageSample(sampleCommercialStage(progress, modelCenter, modelRadius, engine.value.cameraRig.camera.fov, engine.value.cameraRig.camera.aspect))
}

async function handleViewportReady(canvas: HTMLCanvasElement): Promise<void> {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) scrollSyncEnabled.value = false
  const probe = detectWebGLSupport()
  if (!probe.supported) {
    webglSupported.value = false
    webglError.value = probe.reason ?? 'WebGL2 indisponível neste navegador.'
    return
  }
  let instance: StudioEngine
  try {
    instance = new StudioEngine(canvas, 'industrial-dark', {
      initialQualityMode: qualityMode.value,
      onTelemetry: (snap) => { telemetry.value = snap },
      onContextLossChange: (lost) => { contextLost.value = lost },
      onBeforeRender: (deltaSec) => {
        if (assembly.update(deltaSec)) {
          const snap = assembly.getSnapshot()
          explodeProgress.value = snap.explodeProgress
          playMode.value = snap.playMode
        }
        vfx.update(deltaSec, {
          openRatio: openRatio.value, cutawayRatio: cutawayRatio.value, explodeProgress: explodeProgress.value,
          waterEnabled: waterEnabled.value, gasEnabled: gasEnabled.value, vaporEnabled: vaporEnabled.value, gasDensity: gasDensity.value
        })
      }
    })
  } catch (err) {
    webglSupported.value = false
    webglError.value = err instanceof Error ? err.message : 'WebGL2 indisponível neste navegador.'
    return
  }

  engine.value = instance
  instance.cameraRig.controls.addEventListener('start', () => { scrollSyncEnabled.value = false })
  try {
    const loaded = await importGlbFromUrl('/models/valve-demo.glb', 'valve-demo.glb')
    valveGroup = loaded.group
    instance.getSubjectRoot().add(loaded.group, vfx.root)
    const box = new THREE.Box3().setFromObject(loaded.group)
    const size = new THREE.Vector3()
    box.getCenter(modelCenter)
    box.getSize(size)
    modelRadius = Math.max(0.08, size.length() * 0.5)
    vfx.root.position.copy(loaded.group.position)
    parts.value = assembly.bindRoot(loaded.group)
    instance.focusSubject(true)
    if (scrollSyncEnabled.value) syncFromScroll()
  } catch (err) {
    loadError.value = err instanceof Error ? err.message : 'Falha ao carregar valve-demo.glb'
  }
  instance.start()
  void mountCanvas
}

function setExplode(v: number): void {
  scrollSyncEnabled.value = false
  assembly.setPlayMode('paused')
  playMode.value = 'paused'
  explodeProgress.value = v
  assembly.setExplodeProgress(v)
}

function setOpen(v: number): void { openRatio.value = v; assembly.setActuationOpen(v) }
function setCutaway(v: number): void { cutawayRatio.value = v; assembly.setCutaway(v) }
function handlePlay(mode: AssemblyPlayMode): void { scrollSyncEnabled.value = false; playMode.value = mode; assembly.setPlayMode(mode) }
function selectPart(id: string | null): void { selectedPartId.value = id; assembly.selectPart(id) }
function jumpChapter(index: number): void {
  scrollSyncEnabled.value = false
  applyStageSample(sampleCommercialStage(index / Math.max(1, COMMERCIAL_CHAPTERS.length - 1), modelCenter, modelRadius))
}

function onKeyNav(e: KeyboardEvent): void {
  if (quoteOpen.value) return
  if (e.key === 'ArrowDown') jumpChapter(Math.min(COMMERCIAL_CHAPTERS.length - 1, activeChapterIdx.value + 1))
  else if (e.key === 'ArrowUp') jumpChapter(Math.max(0, activeChapterIdx.value - 1))
}

function setCamera(preset: CameraViewPreset): void { scrollSyncEnabled.value = false; engine.value?.setCameraPreset(preset) }

onMounted(() => { window.addEventListener('scroll', syncFromScroll, { passive: true }); window.addEventListener('keydown', onKeyNav) })
onBeforeUnmount(() => {
  window.removeEventListener('scroll', syncFromScroll)
  window.removeEventListener('keydown', onKeyNav)
  assembly.dispose()
  vfx.dispose()
  if (valveGroup) disposeSubtree(valveGroup)
})
</script>

<template>
  <div class="min-h-screen overflow-x-clip bg-[#090b10] text-[#edf0f5]">
    <header class="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#1d2230] bg-[#090b10]/90 px-4 py-2.5 backdrop-blur-md">
      <div class="flex items-center gap-4">
        <span class="font-mono text-xs font-semibold tracking-[0.22em] text-[#d6b685]">
          AUREA FLOW // V-08
        </span>
        <span class="hidden text-[11px] text-[#8d95a6] md:inline">
          Experiência Comercial Conceitual 3D
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-3 font-mono text-[11px]">
        <span data-testid="exp-telemetry-fps" class="text-[#c8cfdc]">
          {{ telemetry.fps.toFixed(1) }} FPS · {{ telemetry.calls }} draws
        </span>
        <select
          data-testid="quality-select"
          :value="qualityMode"
          aria-label="Qualidade Gráfica"
          class="border border-[#272c3a] bg-[#0f131d] px-2 py-1 text-[11px] text-white"
          @change="setQualityMode(($event.target as HTMLSelectElement).value as QualityMode)"
        >
          <option value="auto">Auto</option>
          <option value="economic">Econômico</option>
          <option value="high">Alto</option>
          <option value="ultra">Ultra</option>
        </select>
        <NuxtLink to="/" class="border border-[#272c3a] px-2.5 py-1 text-[#b4bccb] hover:border-[#d6b685] hover:text-white">
          Labs Técnicos
        </NuxtLink>
        <button
          type="button"
          data-testid="exp-open-cta"
          class="border border-[#d6b685] bg-[#d6b685] px-3 py-1 font-semibold text-[#090b10] hover:opacity-90"
          @click="quoteOpen = true"
        >
          Solicitar Proposta
        </button>
      </div>
    </header>

    <main ref="scrollContainerRef" class="grid min-w-0 lg:grid-cols-[1.2fr_430px]">
      <section class="flex min-w-0 flex-col border-b border-[#1d2230] lg:sticky lg:top-[46px] lg:h-[calc(100vh-46px)] lg:border-b-0 lg:border-r">
        <div class="relative min-h-[340px] flex-1 bg-[#090b10]">
          <ClientOnly>
            <StudioViewport
              hud-label="AUREA FLOW // SÉRIE V-08 (CONCEITUAL)"
              :webgl-supported="webglSupported"
              :webgl-error="webglError"
              :context-lost="contextLost"
              show-camera-bar
              @ready="handleViewportReady"
              @camera-preset="setCamera"
            />
            <template #fallback>
              <div class="h-full w-full bg-[#090b10]" />
            </template>
          </ClientOnly>

          <div
            v-if="selectedPart"
            data-testid="selected-part-callout"
            class="absolute left-3 bottom-14 max-w-xs border border-[#d6b685]/70 bg-[#0c0f16]/92 p-3 text-xs backdrop-blur-md"
          >
            <p class="font-mono text-[10px] uppercase tracking-wider text-[#d6b685]">{{ selectedPart.id }}</p>
            <p class="mt-0.5 font-medium text-white">{{ selectedPart.label }}</p>
            <p class="mt-1 text-[11px] text-[#b4bccb]">{{ selectedPart.role }}</p>
          </div>

          <div
            v-if="gasEnabled"
            data-testid="gas-illustrative-notice"
            class="pointer-events-none absolute right-3 top-3 border border-[#6bd8b5]/60 bg-[#0b1514]/90 px-2.5 py-1 font-mono text-[10px] text-[#bdf5e2]"
          >
            Gás: representação ilustrativa (não CFD)
          </div>

          <p v-if="loadError" class="absolute inset-x-4 top-12 border border-red-500 bg-[#140c0c] p-2 font-mono text-xs text-red-300">
            {{ loadError }}
          </p>
        </div>

        <ExperienceControlsDock
          :explode-progress="explodeProgress"
          :open-ratio="openRatio"
          :cutaway-ratio="cutawayRatio"
          :play-mode="playMode"
          :water-enabled="waterEnabled"
          :gas-enabled="gasEnabled"
          :vapor-enabled="vaporEnabled"
          :gas-density="gasDensity"
          :parts="parts"
          :selected-part-id="selectedPartId"
          :scroll-sync-enabled="scrollSyncEnabled"
          @update:explode="setExplode"
          @update:open-ratio="setOpen"
          @update:cutaway="setCutaway"
          @update:gas-density="gasDensity = $event"
          @play="handlePlay"
          @toggle-water="waterEnabled = !waterEnabled"
          @toggle-gas="gasEnabled = !gasEnabled"
          @toggle-vapor="vaporEnabled = !vaporEnabled"
          @toggle-scroll-sync="scrollSyncEnabled = !scrollSyncEnabled; if (scrollSyncEnabled) syncFromScroll()"
          @select-part="selectPart"
        />
      </section>

      <aside class="flex min-w-0 flex-col gap-10 px-6 py-10">
        <article
          v-for="(ch, idx) in COMMERCIAL_CHAPTERS"
          :key="ch.id"
          :data-testid="`commercial-chapter-${idx}`"
          tabindex="0"
          :aria-current="activeChapterIdx === idx ? 'step' : undefined"
          class="cursor-pointer border p-6 transition-colors focus:border-[#d6b685] focus:outline-none"
          :class="activeChapterIdx === idx ? 'border-[#d6b685] bg-[#10141e]' : 'border-[#1d2230] bg-[#0c0f16]/75 hover:border-[#343b4f]'"
          @click="jumpChapter(idx)"
          @keydown.enter="jumpChapter(idx)"
        >
          <p class="font-mono text-[10px] tracking-[0.22em] text-[#d6b685]">
            {{ ch.code }} // {{ ch.eyebrow }}
          </p>
          <h2 class="mt-2 text-2xl font-medium tracking-tight text-white">
            {{ ch.title }}
          </h2>
          <p class="mt-3 text-sm leading-relaxed text-[#b2bac9]">
            {{ ch.summary }}
          </p>
          <ul class="mt-4 flex flex-wrap gap-2">
            <li
              v-for="tag in ch.highlights"
              :key="tag"
              class="border border-[#272d3d] bg-[#090b10] px-2.5 py-1 font-mono text-[10px] text-[#d6dce8]"
            >
              {{ tag }}
            </li>
          </ul>
        </article>

        <section class="border border-[#262b3a] bg-[#0e121b] p-6">
          <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d6b685]">
            Especificação Conceitual Transparente
          </p>
          <dl class="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div class="border-t border-[#1e2331] pt-2">
              <dt class="text-[#8890a2]">Conjunto</dt>
              <dd class="mt-0.5 font-medium text-white">9 componentes físicos</dd>
            </div>
            <div class="border-t border-[#1e2331] pt-2">
              <dt class="text-[#8890a2]">Atuação</dt>
              <dd class="mt-0.5 font-medium text-white">1/4 de volta (0° – 90°)</dd>
            </div>
            <div class="border-t border-[#1e2331] pt-2">
              <dt class="text-[#8890a2]">VFX em Tempo Real</dt>
              <dd class="mt-0.5 font-medium text-white">Água GLSL, Gás, Vapor</dd>
            </div>
            <div class="border-t border-[#1e2331] pt-2">
              <dt class="text-[#8890a2]">Certificação</dt>
              <dd class="mt-0.5 font-medium text-[#d6b685]">Conceito Demo (Não Certificada)</dd>
            </div>
          </dl>
          <button
            type="button"
            data-testid="exp-bottom-cta"
            class="mt-6 w-full border border-[#d6b685] bg-[#d6b685] py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#090b10] hover:opacity-90"
            @click="quoteOpen = true"
          >
            Solicitar Proposta Técnica Demo
          </button>
        </section>
      </aside>
    </main>

    <QuoteDrawerModal :open="quoteOpen" @close="quoteOpen = false" />
  </div>
</template>
