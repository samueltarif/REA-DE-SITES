<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    modelValue: number
    min: number
    max: number
    step?: number
    unit?: string
  }>(),
  {
    step: 0.01,
    unit: ''
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()
</script>

<template>
  <label class="block space-y-1">
    <div class="flex items-center justify-between text-[11px]">
      <span class="text-studio-muted">{{ label }}</span>
      <span class="font-mono tabular-nums text-studio-ink">
        {{ Number(modelValue).toFixed(step >= 1 ? 0 : 2) }}{{ unit }}
      </span>
    </div>
    <input
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="modelValue"
      class="h-1.5 w-full cursor-pointer bg-studio-border"
      @input="emit('update:modelValue', Number(($event.target as HTMLInputElement).value))"
    />
  </label>
</template>
