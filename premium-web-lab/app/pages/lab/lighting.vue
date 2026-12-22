<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import ControlSlider from '~/components/studio/ControlSlider.vue'
import StudioTopBar from '~/components/studio/StudioTopBar.vue'
import StudioViewport from '~/components/studio/StudioViewport.client.vue'
import { useLabEngine } from '~/composables/useLabEngine'
import { disposeSubtree } from '~/three/core/resourceRegistry'
import type { StudioEngine } from '~/three/core/studioEngine'
import type { CameraViewPreset, StudioConfig, StudioPresetId } from '~/three/core/types'
import {
  buildInstrumentCalibrationBody,
  type InstrumentBodyHandle
} from '~/three/geometry/instrumentTestBody'
import {
  buildMaterialSpecimen,
  type MaterialSpecimenHandle
} from '~/three/geometry/precisionSpecimen'
import { cloneStudioPreset } from '~/three/lighting/studioPresets'
import { MaterialFactory } from '~/three/materials/materialFactory'
import { cloneMaterialPreset } from '~/three/materials/materialPresets'

const {
  engine,
  telemetry,
  webglSupported,
  webglError,
  contextLost,
  qualityMode,
  mountCanvas,
  setQualityMode,
  setStudioPreset
} = useLabEngine('industrial-dark')

const config = ref<StudioConfig>(cloneStudioPreset('industrial-dark'))
const specimenKind = ref<'g01' | 'm01'>('g01')
const showJsonPreview = ref(false)

let currentHandle: InstrumentBodyHandle | MaterialSpecimenHandle | null = null

function rebuildSubject(instance: StudioEngine): void {
  const root = instance.getSubjectRoot()
  while (root.children.length > 0) {
    const child = root.children[0]
    if (!child) break
    root.remove(child)
    disposeSubtree(child)
  }
  currentHandle?.dispose()
  currentHandle = null

  const factory = new MaterialFactory(instance.registry)
  const envPair = instance.lighting.getEnvironmentPair()

  if (specimenKind.value === 'g01') {
    const handle = buildInstrumentCalibrationBody(factory, envPair)
    root.add(handle.group)
    currentHandle = handle
  } else {
    const mat = factory.createMaterial(cloneMaterialPreset('brushed-stainless'), envPair)
    const handle = buildMaterialSpecimen('assembly', mat, factory, envPair)
    root.add(handle.group)
    currentHandle = handle
  }

  instance.focusSubject(true)
}

function handleReady(instanceCanvas: HTMLCanvasElement): void {
  mountCanvas(instanceCanvas, (instance) => {
    rebuildSubject(instance)
  })
}

function selectStudio(id: StudioPresetId): void {
  setStudioPreset(id)
  if (engine.value) {
    config.value = engine.value.lighting.getConfig()
  }
}

function patchConfig<K extends keyof StudioConfig>(key: K, value: StudioConfig[K]): void {
  config.value = { ...config.value, [key]: value }
  if (engine.value) {
    config.value = engine.value.updateStudioConfig({ [key]: value })
  }
}

function toggleSpecimen(kind: 'g01' | 'm01'): void {
  specimenKind.value = kind
  if (engine.value) rebuildSubject(engine.value)
}

function exportJson(): void {
  const payload = JSON.stringify(config.value, null, 2)
  const blob = new Blob([payload], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `lighting-${config.value.id}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

function handleCamera(preset: CameraViewPreset): void {
  engine.value?.setCameraPreset(preset)
}

onBeforeUnmount(() => {
  currentHandle?.dispose()
  currentHandle = null
})
</script>

<template>
  <div class="flex h-screen flex-col overflow-hidden bg-studio-bg text-studio-ink">
    <StudioTopBar
      :telemetry="telemetry"
      :quality-mode="qualityMode"
      @update:quality-mode="setQualityMode"
    />

    <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-[1fr_330px]">
      <div class="relative h-full min-h-[320px] w-full overflow-hidden bg-studio-bg">
        <ClientOnly>
          <StudioViewport
            :hud-label="`LIGHTING LAB // ${config.label.toUpperCase()}`"
            :webgl-supported="webglSupported"
            :webgl-error="webglError"
            :context-lost="contextLost"
            show-camera-bar
            @ready="handleReady"
            @camera-preset="handleCamera"
          />
          <template #fallback>
            <div class="h-full w-full bg-studio-bg" />
          </template>
        </ClientOnly>
      </div>

      <aside class="flex flex-col gap-4 overflow-y-auto border-t border-studio-border bg-studio-panel p-4 lg:border-l lg:border-t-0">
        <div>
          <p class="font-mono text-[10px] uppercase tracking-[0.16em] text-studio-accent">
            Estúdios PMREM Procedurais
          </p>
          <div class="mt-2 grid grid-cols-1 gap-1.5">
            <button
              v-for="item in ([
                { id: 'industrial-light', name: 'Industrial Claro' },
                { id: 'industrial-dark', name: 'Industrial Escuro Cinematográfico' },
                { id: 'technical-neutral', name: 'Técnico Neutro (D65)' }
              ] as const)"
              :key="item.id"
              type="button"
              :data-testid="`studio-${item.id}`"
              class="border px-3 py-2 text-left text-xs transition-colors"
              :class="
                config.id === item.id
                  ? 'border-studio-accent bg-studio-hover text-studio-ink'
                  : 'border-studio-border text-studio-muted hover:text-studio-ink'
              "
              @click="selectStudio(item.id)"
            >
              {{ item.name }}
            </button>
          </div>
          <p class="mt-2 text-[11px] leading-relaxed text-studio-muted">
            {{ config.description }}
          </p>
        </div>

        <div class="border-t border-studio-border pt-3">
          <p class="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-studio-muted">
            Corpo de Validação
          </p>
          <div class="grid grid-cols-2 gap-1">
            <button
              type="button"
              class="border px-2 py-1 font-mono text-[11px]"
              :class="specimenKind === 'g01' ? 'border-studio-accent text-studio-ink' : 'border-studio-border text-studio-muted'"
              @click="toggleSpecimen('g01')"
            >
              Corpo G-01
            </button>
            <button
              type="button"
              class="border px-2 py-1 font-mono text-[11px]"
              :class="specimenKind === 'm01' ? 'border-studio-accent text-studio-ink' : 'border-studio-border text-studio-muted'"
              @click="toggleSpecimen('m01')"
            >
              Espécime M-01
            </button>
          </div>
        </div>

        <div class="space-y-3 border-t border-studio-border pt-3">
          <ControlSlider label="Exposição ToneMapping" :model-value="config.exposure" :min="0.4" :max="2.2" :step="0.02" @update:model-value="patchConfig('exposure', $event)" />
          <ControlSlider label="Intensidade IBL" :model-value="config.envIntensity" :min="0.1" :max="2.5" :step="0.05" @update:model-value="patchConfig('envIntensity', $event)" />
          <ControlSlider label="Rotação do Ambiente" :model-value="config.envRotationDeg" :min="0" :max="360" :step="1" unit="°" @update:model-value="patchConfig('envRotationDeg', $event)" />
          <ControlSlider label="Luz Principal (Key)" :model-value="config.keyIntensity" :min="0" :max="5" :step="0.05" @update:model-value="patchConfig('keyIntensity', $event)" />
          <ControlSlider label="Preenchimento (Fill)" :model-value="config.fillIntensity" :min="0" :max="3" :step="0.05" @update:model-value="patchConfig('fillIntensity', $event)" />
          <ControlSlider label="Recorte (Rim)" :model-value="config.rimIntensity" :min="0" :max="4" :step="0.05" @update:model-value="patchConfig('rimIntensity', $event)" />
          <ControlSlider label="Rebate Inferior" :model-value="config.underIntensity" :min="0" :max="2" :step="0.05" @update:model-value="patchConfig('underIntensity', $event)" />

          <label class="flex items-center justify-between border border-studio-border bg-studio-bg px-2.5 py-1.5 text-xs">
            <span class="text-studio-muted">Isolar IBL Neutro</span>
            <input
              type="checkbox"
              :checked="config.useNeutralEnv"
              @change="patchConfig('useNeutralEnv', ($event.target as HTMLInputElement).checked)"
            />
          </label>

          <label class="flex items-center justify-between border border-studio-border bg-studio-bg px-2.5 py-1.5 text-xs">
            <span class="text-studio-muted">Bloom HDR Discreto</span>
            <input
              type="checkbox"
              :checked="config.bloomEnabled"
              @change="patchConfig('bloomEnabled', ($event.target as HTMLInputElement).checked)"
            />
          </label>
        </div>

        <div class="mt-auto space-y-2 border-t border-studio-border pt-3">
          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="export-lighting-json"
              class="border border-studio-accent bg-studio-hover px-3 py-1.5 font-mono text-[11px] text-studio-ink"
              @click="exportJson"
            >
              Exportar JSON
            </button>
            <button
              type="button"
              class="border border-studio-border px-3 py-1.5 font-mono text-[11px] text-studio-muted hover:text-studio-ink"
              @click="showJsonPreview = !showJsonPreview"
            >
              {{ showJsonPreview ? 'Ocultar JSON' : 'Ver JSON' }}
            </button>
          </div>
          <pre
            v-if="showJsonPreview"
            class="max-h-40 overflow-auto border border-studio-border bg-studio-bg p-2 font-mono text-[10px] text-studio-muted"
          >{{ JSON.stringify(config, null, 2) }}</pre>
        </div>
      </aside>
    </div>
  </div>
</template>
