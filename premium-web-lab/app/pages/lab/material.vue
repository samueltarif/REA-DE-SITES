<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import type * as THREE from 'three'
import ControlSlider from '~/components/studio/ControlSlider.vue'
import StudioTopBar from '~/components/studio/StudioTopBar.vue'
import StudioViewport from '~/components/studio/StudioViewport.client.vue'
import { useLabEngine } from '~/composables/useLabEngine'
import { disposeSubtree } from '~/three/core/resourceRegistry'
import type { StudioEngine } from '~/three/core/studioEngine'
import type {
  CameraViewPreset,
  MaterialPresetId,
  MaterialPresetSpec,
  StudioPresetId
} from '~/three/core/types'
import {
  buildMaterialSpecimen,
  type MaterialSpecimenHandle,
  type MaterialSpecimenMode
} from '~/three/geometry/precisionSpecimen'
import { MaterialFactory } from '~/three/materials/materialFactory'
import { cloneMaterialPreset, MATERIAL_PRESET_LIST } from '~/three/materials/materialPresets'

const STORAGE_KEY = 'obsidian-studio:material-presets:v1'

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

const spec = ref<MaterialPresetSpec>(cloneMaterialPreset('brushed-stainless'))
const specimenMode = ref<MaterialSpecimenMode>('swatch')
const statusMsg = ref<string | null>(null)

let factory: MaterialFactory | null = null
let activeMat: THREE.MeshPhysicalMaterial | null = null
let specimenHandle: MaterialSpecimenHandle | null = null

function loadSavedOverride(id: MaterialPresetId): MaterialPresetSpec {
  const base = cloneMaterialPreset(id)
  if (typeof localStorage === 'undefined') return base
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return base
    const map = JSON.parse(raw) as Partial<Record<MaterialPresetId, MaterialPresetSpec>>
    return map[id] ? { ...base, ...map[id] } : base
  } catch {
    return base
  }
}

function syncMaterialToGpu(): void {
  if (!engine.value || !factory || !activeMat) return
  factory.applySpec(activeMat, spec.value, engine.value.lighting.getEnvironmentPair())
}

function rebuildSpecimen(instance: StudioEngine): void {
  const root = instance.getSubjectRoot()
  while (root.children.length > 0) {
    const child = root.children[0]
    if (!child) break
    root.remove(child)
    disposeSubtree(child)
  }
  specimenHandle?.dispose()
  if (!factory) factory = new MaterialFactory(instance.registry)
  const envPair = instance.lighting.getEnvironmentPair()
  if (!activeMat) activeMat = factory.createMaterial(spec.value, envPair)

  specimenHandle = buildMaterialSpecimen(specimenMode.value, activeMat, factory, envPair)
  root.add(specimenHandle.group)
  instance.focusSubject(true)
}

function handleReady(canvas: HTMLCanvasElement): void {
  mountCanvas(canvas, (instance) => {
    spec.value = loadSavedOverride('brushed-stainless')
    rebuildSpecimen(instance)
  })
}

function selectPreset(id: MaterialPresetId): void {
  spec.value = loadSavedOverride(id)
  statusMsg.value = null
  syncMaterialToGpu()
}

function updateField<K extends keyof MaterialPresetSpec>(key: K, val: MaterialPresetSpec[K]): void {
  spec.value = { ...spec.value, [key]: val }
  syncMaterialToGpu()
}

function switchStudio(id: StudioPresetId): void {
  setStudioPreset(id)
  syncMaterialToGpu()
}

function toggleSpecimen(mode: MaterialSpecimenMode): void {
  specimenMode.value = mode
  if (engine.value) rebuildSpecimen(engine.value)
}

function savePresetLocally(): void {
  if (typeof localStorage === 'undefined') return
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const map = raw ? (JSON.parse(raw) as Record<string, MaterialPresetSpec>) : {}
    map[spec.value.id] = { ...spec.value }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
    statusMsg.value = `Preset "${spec.value.label}" salvo no navegador.`
  } catch {
    statusMsg.value = 'Falha ao salvar no localStorage.'
  }
}

function exportJson(): void {
  const blob = new Blob([JSON.stringify(spec.value, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `material-${spec.value.id}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

function setCamera(preset: CameraViewPreset): void {
  engine.value?.setCameraPreset(preset)
}

onBeforeUnmount(() => {
  specimenHandle?.dispose()
  specimenHandle = null
  activeMat?.dispose()
  activeMat = null
})
</script>

<template>
  <div class="flex h-screen flex-col overflow-hidden bg-studio-bg text-studio-ink">
    <StudioTopBar
      :telemetry="telemetry"
      :quality-mode="qualityMode"
      @update:quality-mode="setQualityMode"
    />

    <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-[1fr_340px]">
      <div class="relative h-full min-h-[320px] w-full overflow-hidden bg-studio-bg">
        <ClientOnly>
          <StudioViewport
            :hud-label="`MATERIAL LAB // ${spec.label.toUpperCase()}`"
            :webgl-supported="webglSupported"
            :webgl-error="webglError"
            :context-lost="contextLost"
            show-camera-bar
            @ready="handleReady"
            @camera-preset="setCamera"
          />
          <template #fallback>
            <div class="h-full w-full bg-studio-bg" />
          </template>
        </ClientOnly>
      </div>

      <aside class="flex flex-col gap-3.5 overflow-y-auto border-t border-studio-border bg-studio-panel p-4 lg:border-l lg:border-t-0">
        <div>
          <p class="font-mono text-[10px] uppercase tracking-[0.16em] text-studio-accent">
            Materiais Físicos PBR (8 Presets)
          </p>
          <div class="mt-2 grid grid-cols-2 gap-1">
            <button
              v-for="item in MATERIAL_PRESET_LIST"
              :key="item.id"
              type="button"
              :data-testid="`mat-${item.id}`"
              class="border px-2 py-1.5 text-left text-[11px] transition-colors"
              :class="
                spec.id === item.id
                  ? 'border-studio-accent bg-studio-hover text-studio-ink'
                  : 'border-studio-border text-studio-muted hover:text-studio-ink'
              "
              @click="selectPreset(item.id)"
            >
              {{ item.label }}
            </button>
          </div>
          <p class="mt-2 text-[11px] text-studio-muted">{{ spec.notes }}</p>
        </div>

        <div class="grid grid-cols-2 gap-1 border-t border-studio-border pt-3">
          <button
            type="button"
            class="border px-2 py-1 font-mono text-[11px]"
            :class="specimenMode === 'swatch' ? 'border-studio-accent text-studio-ink' : 'border-studio-border text-studio-muted'"
            @click="toggleSpecimen('swatch')"
          >
            Multi-Superfície M-01
          </button>
          <button
            type="button"
            class="border px-2 py-1 font-mono text-[11px]"
            :class="specimenMode === 'assembly' ? 'border-studio-accent text-studio-ink' : 'border-studio-border text-studio-muted'"
            @click="toggleSpecimen('assembly')"
          >
            Conjunto Mecânico
          </button>
        </div>

        <div class="grid grid-cols-3 gap-1">
          <button
            v-for="st in ([
              { id: 'industrial-light', label: 'Claro' },
              { id: 'industrial-dark', label: 'Escuro' },
              { id: 'technical-neutral', label: 'Neutro' }
            ] as const)"
            :key="st.id"
            type="button"
            class="border px-2 py-1 font-mono text-[10px]"
            :class="activeStudio === st.id ? 'border-studio-accent text-studio-ink' : 'border-studio-border text-studio-muted'"
            @click="switchStudio(st.id)"
          >
            {{ st.label }}
          </button>
        </div>

        <div class="space-y-2.5 border-t border-studio-border pt-3">
          <label class="flex items-center justify-between text-[11px]">
            <span class="text-studio-muted">Cor Base (Albedo)</span>
            <input
              type="color"
              :value="spec.colorHex"
              class="h-6 w-12 cursor-pointer border border-studio-border bg-studio-bg"
              @input="updateField('colorHex', ($event.target as HTMLInputElement).value)"
            />
          </label>
          <ControlSlider label="Metalness" :model-value="spec.metalness" :min="0" :max="1" :step="0.01" @update:model-value="updateField('metalness', $event)" />
          <ControlSlider label="Roughness" :model-value="spec.roughness" :min="0.01" :max="1" :step="0.01" @update:model-value="updateField('roughness', $event)" />
          <ControlSlider label="Anisotropy" :model-value="spec.anisotropy" :min="0" :max="1" :step="0.01" @update:model-value="updateField('anisotropy', $event)" />
          <ControlSlider label="Clearcoat" :model-value="spec.clearcoat" :min="0" :max="1" :step="0.01" @update:model-value="updateField('clearcoat', $event)" />
          <ControlSlider label="Env Intensity" :model-value="spec.envMapIntensity" :min="0.1" :max="2.5" :step="0.05" @update:model-value="updateField('envMapIntensity', $event)" />
          <ControlSlider label="Micro-relevo (Bump)" :model-value="spec.bumpScale * 1000" :min="0" :max="2" :step="0.05" unit=" mm" @update:model-value="updateField('bumpScale', $event / 1000)" />
          <ControlSlider
            v-if="spec.category === 'glass'"
            label="Transmission"
            :model-value="spec.transmission"
            :min="0"
            :max="1"
            :step="0.02"
            @update:model-value="updateField('transmission', $event)"
          />

          <label class="flex items-center justify-between border border-studio-border bg-studio-bg px-2.5 py-1.5 text-xs">
            <span class="text-studio-muted">Ambiente Neutro Isolado</span>
            <input
              type="checkbox"
              :checked="spec.useNeutralEnv"
              @change="updateField('useNeutralEnv', ($event.target as HTMLInputElement).checked)"
            />
          </label>
        </div>

        <div class="mt-auto space-y-2 border-t border-studio-border pt-3">
          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="save-material-preset"
              class="border border-studio-border bg-studio-bg px-2 py-1.5 font-mono text-[11px] text-studio-ink hover:border-studio-accent"
              @click="savePresetLocally"
            >
              Salvar Preset
            </button>
            <button
              type="button"
              data-testid="export-material-json"
              class="border border-studio-accent bg-studio-hover px-2 py-1.5 font-mono text-[11px] text-studio-ink"
              @click="exportJson"
            >
              Exportar JSON
            </button>
          </div>
          <p v-if="statusMsg" class="font-mono text-[10px] text-studio-accent">{{ statusMsg }}</p>
        </div>
      </aside>
    </div>
  </div>
</template>
