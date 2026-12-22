<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import ControlSlider from '~/components/studio/ControlSlider.vue'
import StudioTopBar from '~/components/studio/StudioTopBar.vue'
import StudioViewport from '~/components/studio/StudioViewport.client.vue'
import { useLabEngine } from '~/composables/useLabEngine'
import { useLenisScroll } from '~/composables/useLenis'
import type { StudioEngine } from '~/three/core/studioEngine'
import type { CameraViewPreset, StudioPresetId } from '~/three/core/types'
import {
  buildInstrumentCalibrationBody,
  type InstrumentBodyHandle
} from '~/three/geometry/instrumentTestBody'
import { MaterialFactory } from '~/three/materials/materialFactory'

useLenisScroll()

const {
  engine,
  telemetry,
  webglSupported,
  webglError,
  contextLost,
  qualityMode,
  activeStudio,
  mountCanvas,
  setQualityMode,
  setStudioPreset
} = useLabEngine('industrial-dark')

const pressureBar = ref(4.2)
const autoRotate = ref(true)
let bodyHandle: InstrumentBodyHandle | null = null

function handleViewportReady(canvas: HTMLCanvasElement): void {
  mountCanvas(canvas, (instance: StudioEngine) => {
    const factory = new MaterialFactory(instance.registry)
    const envPair = instance.lighting.getEnvironmentPair()
    bodyHandle = buildInstrumentCalibrationBody(factory, envPair)
    bodyHandle.setIllustrativePressure(pressureBar.value)
    instance.getSubjectRoot().add(bodyHandle.group)
    instance.focusSubject(true)
    instance.setAutoRotateSpeed(autoRotate.value ? 0.22 : 0)
  })
}

function updatePressure(value: number): void {
  pressureBar.value = value
  bodyHandle?.setIllustrativePressure(value)
}

function toggleRotation(): void {
  autoRotate.value = !autoRotate.value
  engine.value?.setAutoRotateSpeed(autoRotate.value ? 0.22 : 0)
}

function switchStudio(id: StudioPresetId): void {
  setStudioPreset(id)
}

function setCamera(preset: CameraViewPreset): void {
  engine.value?.setCameraPreset(preset)
}

onBeforeUnmount(() => {
  bodyHandle?.dispose()
  bodyHandle = null
})

const labs = [
  {
    to: '/lab/lighting',
    code: 'LAB 01',
    title: 'Lighting Lab',
    summary: 'Três estúdios PMREM procedurais (Claro, Escuro Cinematográfico, Técnico Neutro) com controle de exposição e exportação JSON.'
  },
  {
    to: '/lab/material',
    code: 'LAB 02',
    title: 'Material Lab',
    summary: 'Oito metais, elastômero e vidro físico calibrados sobre corpo multi-superfície M-01 com mapas micro-usinados.'
  },
  {
    to: '/lab/geometry',
    code: 'LAB 03',
    title: 'Geometry Lab',
    summary: 'Importador local GLB/GLTF (Meshopt/Draco), árvore hierárquica, vistas ortogonais, wireframe/blueprint/normais e escala em mm.'
  },
  {
    to: '/lab/cad-showcase',
    code: 'CAD-TO-WEB',
    title: 'CAD Showcase (Flange)',
    summary: 'Flange paramétrico FreeCAD -> Blender PBR -> GLB em escala métrica 1:1 com câmera 3D por scroll e troca de acabamento.'
  },
  {
    to: '/experience/valvula-pro',
    code: 'MISSÃO 03 // COMERCIAL',
    title: 'Experiência Válvula V-08',
    summary: 'Página comercial premium com montagem/desmontagem sequencial de 9 peças, corte interno e VFX de água, gás e vapor.'
  }
]
</script>

<template>
  <div class="flex min-h-screen flex-col bg-studio-bg text-studio-ink">
    <StudioTopBar
      :telemetry="telemetry"
      :quality-mode="qualityMode"
      @update:quality-mode="setQualityMode"
    />

    <main class="flex-1">
      <section class="grid border-b border-studio-border lg:grid-cols-[1fr_340px]">
        <div class="relative h-[52vh] min-h-[340px] overflow-hidden bg-studio-bg lg:h-[78vh]">
          <ClientOnly>
            <StudioViewport
              hud-label="HUB // CORPO DE CALIBRAÇÃO G-01 (NÃO COMERCIAL)"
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
        </div>

        <aside class="flex flex-col justify-between border-t border-studio-border bg-studio-panel p-5 lg:border-l lg:border-t-0">
          <div class="space-y-5">
            <div>
              <p class="font-mono text-[10px] uppercase tracking-[0.18em] text-studio-accent">
                Estúdio WebGL2 Modular // Missão 03
              </p>
              <h1 class="mt-2 text-2xl font-medium tracking-tight text-studio-ink">
                Obsidian CAD Studio
              </h1>
              <p class="mt-2 text-xs leading-relaxed text-studio-muted">
                Infraestrutura independente em Nuxt 4 + Three.js puro para validação visual de
                iluminação PMREM, materiais metálicos físicos e inspeção geométrica em escala real.
              </p>
            </div>

            <div class="space-y-2 border-t border-studio-border pt-4">
              <p class="font-mono text-[10px] uppercase tracking-[0.14em] text-studio-muted">
                Estúdio Ativo
              </p>
              <div class="grid grid-cols-3 gap-1">
                <button
                  v-for="preset in ([
                    { id: 'industrial-light', label: 'Claro' },
                    { id: 'industrial-dark', label: 'Escuro' },
                    { id: 'technical-neutral', label: 'Neutro' }
                  ] as const)"
                  :key="preset.id"
                  type="button"
                  class="border px-2 py-1.5 font-mono text-[11px] transition-colors"
                  :class="
                    activeStudio === preset.id
                      ? 'border-studio-accent bg-studio-hover text-studio-ink'
                      : 'border-studio-border text-studio-muted hover:text-studio-ink'
                  "
                  @click="switchStudio(preset.id)"
                >
                  {{ preset.label }}
                </button>
              </div>
            </div>

            <div class="space-y-3 border-t border-studio-border pt-4">
              <ControlSlider
                label="Pressão Ilustrativa (G-01)"
                :model-value="pressureBar"
                :min="0"
                :max="10"
                :step="0.1"
                unit=" bar"
                @update:model-value="updatePressure"
              />
              <button
                type="button"
                class="w-full border border-studio-border bg-studio-bg px-3 py-1.5 font-mono text-[11px] text-studio-ink transition-colors hover:border-studio-accent"
                @click="toggleRotation"
              >
                {{ autoRotate ? 'Pausar Rotação Orbital' : 'Retomar Rotação Orbital' }}
              </button>
            </div>
          </div>

          <div class="mt-6 border border-studio-border bg-studio-bg p-3 text-[11px] leading-relaxed text-studio-muted">
            <strong class="font-mono text-[10px] uppercase tracking-wider text-studio-accent">
              Transparência Técnica (PoC)
            </strong>
            <p class="mt-1">
              O modelo exibido é o corpo procedural não comercial <code>G-01</code>. Embora
              Blender 5.3.1 e FreeCAD 26.3.0 estejam disponíveis no workspace, portais CAD
              externos bloquearam download anônimo do STEP oficial; por isso nenhuma peça
              comercial falsa foi fabricada.
            </p>
          </div>
        </aside>
      </section>

      <section class="mx-auto max-w-6xl px-6 py-12">
        <div class="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-studio-border pb-4">
          <div>
            <p class="font-mono text-[10px] uppercase tracking-[0.18em] text-studio-muted">
              Arquitetura Desacoplada
            </p>
            <h2 class="mt-1 text-lg font-medium text-studio-ink">Laboratórios Disponíveis</h2>
          </div>
          <p class="font-mono text-[11px] text-studio-muted">
            1 unidade Three.js = 1 metro • NeutralToneMapping + sRGB
          </p>
        </div>

        <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <NuxtLink
            v-for="lab in labs"
            :key="lab.to"
            :to="lab.to"
            class="group flex flex-col justify-between border border-studio-border bg-studio-panel p-5 transition-colors hover:border-studio-accent hover:bg-studio-hover"
          >
            <div>
              <p class="font-mono text-[10px] tracking-[0.16em] text-studio-accent">{{ lab.code }}</p>
              <h3 class="mt-2 text-base font-medium text-studio-ink">{{ lab.title }}</h3>
              <p class="mt-2 text-xs leading-relaxed text-studio-muted">{{ lab.summary }}</p>
            </div>
            <span class="mt-5 font-mono text-[11px] text-studio-ink group-hover:text-studio-accent">
              Abrir laboratório ->
            </span>
          </NuxtLink>
        </div>
      </section>
    </main>
  </div>
</template>
