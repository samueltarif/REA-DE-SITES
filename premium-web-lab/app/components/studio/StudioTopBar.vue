<script setup lang="ts">
import { computed } from 'vue'
import type { QualityMode, QualityTier, TelemetrySnapshot } from '~/three/core/types'

const props = defineProps<{
  telemetry: TelemetrySnapshot
  qualityMode: QualityMode
}>()

const emit = defineEmits<{
  'update:qualityMode': [mode: QualityMode]
}>()

const route = useRoute()

const navLinks = [
  { to: '/', label: 'Hub' },
  { to: '/lab/lighting', label: 'Lighting Lab' },
  { to: '/lab/material', label: 'Material Lab' },
  { to: '/lab/geometry', label: 'Geometry Lab' },
  { to: '/lab/cad-showcase', label: 'CAD Showcase' },
  { to: '/experience/valvula-pro', label: 'Experiência Comercial' }
]

const tierLabels: Record<QualityTier, string> = {
  economic: 'Econômico',
  high: 'Alto',
  ultra: 'Ultra'
}

const appliedQualityText = computed(() => {
  const tierText = tierLabels[props.telemetry.activeTier]
  return props.qualityMode === 'auto'
    ? `Auto -> Aplicado: ${tierText}`
    : `Fixo: ${tierText}`
})
</script>

<template>
  <header
    class="flex flex-wrap items-center justify-between gap-3 border-b border-studio-border bg-studio-panel px-4 py-2 text-xs"
  >
    <div class="flex items-center gap-4">
      <NuxtLink to="/" class="font-mono text-[11px] font-semibold tracking-[0.14em] text-studio-ink">
        <span class="text-studio-accent">■</span> OBSIDIAN STUDIO LAB
      </NuxtLink>
      <nav aria-label="Navegação dos laboratórios" class="flex flex-wrap items-center gap-1">
        <NuxtLink
          v-for="item in navLinks"
          :key="item.to"
          :to="item.to"
          class="border px-2.5 py-1 transition-colors"
          :class="
            route.path === item.to
              ? 'border-studio-accent bg-studio-hover text-studio-ink'
              : 'border-transparent text-studio-muted hover:border-studio-border hover:text-studio-ink'
          "
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
    </div>

    <div class="flex flex-wrap items-center gap-2.5 font-mono text-[11px] tabular-nums text-studio-muted">
      <span data-testid="telemetry-fps">
        <strong class="text-studio-ink">{{ telemetry.fps.toFixed(1) }}</strong> FPS
      </span>
      <span data-testid="telemetry-frame">
        {{ telemetry.frameTimeMs.toFixed(1) }} ms (p95 {{ telemetry.p95FrameMs.toFixed(1) }})
      </span>
      <span data-testid="telemetry-calls">{{ telemetry.calls }} draws</span>
      <span data-testid="telemetry-tris" class="hidden xl:inline">{{ telemetry.triangles.toLocaleString('pt-BR') }} tris</span>
      <span v-if="telemetry.lines > 0" data-testid="telemetry-lines" class="hidden xl:inline text-studio-accent">
        {{ telemetry.lines.toLocaleString('pt-BR') }} linhas
      </span>
      <span data-testid="telemetry-dpr" class="hidden sm:inline">DPR {{ telemetry.dpr.toFixed(2) }}</span>
      <span data-testid="telemetry-render-config" class="hidden lg:inline">
        Shadow {{ telemetry.shadowMapSize }} · MSAA {{ telemetry.msaaSamples }}x
      </span>

      <div class="flex items-center gap-1.5">
        <label class="flex items-center gap-1.5 border border-studio-border bg-studio-bg px-2 py-0.5">
          <span class="text-[10px] uppercase tracking-wider">Qualidade</span>
          <select
            data-testid="quality-select"
            :value="qualityMode"
            class="bg-transparent text-studio-ink outline-none"
            @change="emit('update:qualityMode', ($event.target as HTMLSelectElement).value as QualityMode)"
          >
            <option value="auto" class="bg-studio-panel">Automático</option>
            <option value="economic" class="bg-studio-panel">Econômico</option>
            <option value="high" class="bg-studio-panel">Alto</option>
            <option value="ultra" class="bg-studio-panel">Ultra</option>
          </select>
        </label>

        <span
          data-testid="applied-quality-badge"
          class="border px-2 py-0.5 text-[10px]"
          :class="
            qualityMode === 'auto'
              ? 'border-studio-border bg-studio-bg text-studio-muted'
              : 'border-studio-accent bg-studio-hover text-studio-ink'
          "
        >
          {{ appliedQualityText }}
        </span>
      </div>
    </div>
  </header>
</template>
