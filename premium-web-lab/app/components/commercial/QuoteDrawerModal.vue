<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const company = ref('')
const email = ref('')
const fluidType = ref('Água Industrial / Vapor')
const submitted = ref(false)

function handleKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape') emit('close')
}

function submitDemo(): void {
  if (!company.value.trim()) return
  submitted.value = true
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div
    v-if="open"
    data-testid="quote-modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="quote-modal-title"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
  >
    <div class="w-full max-w-md border border-[#343949] bg-[#0e1118] p-6 text-[#edf0f5] shadow-2xl">
      <div class="flex items-start justify-between gap-4 border-b border-[#232735] pb-3">
        <div>
          <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d6b685]">
            Simulação Local de Orçamento
          </p>
          <h2 id="quote-modal-title" class="mt-1 text-lg font-medium">
            Solicitar Proposta Técnica (Série V-08)
          </h2>
        </div>
        <button
          type="button"
          data-testid="quote-close-btn"
          aria-label="Fechar janela de orçamento"
          class="border border-[#2e3343] px-2.5 py-1 font-mono text-xs text-[#a5adbd] hover:text-white"
          @click="emit('close')"
        >
          Esc
        </button>
      </div>

      <p class="mt-3 border border-[#2a2f3d] bg-[#141822] p-2.5 text-[11px] leading-relaxed text-[#b2bac9]">
        Aviso de transparência: este formulário opera apenas em memória local como demonstração de fluxo
        comercial. Nenhum dado é transmitido a servidores externos.
      </p>

      <div v-if="submitted" data-testid="quote-submitted-msg" class="mt-4 space-y-3 border border-[#d6b685]/50 bg-[#d6b685]/10 p-4 text-xs">
        <p class="font-medium text-[#f4e6cf]">Solicitação demonstrativa registrada localmente.</p>
        <p class="text-[#c8cfdc]">
          Empresa: <strong>{{ company }}</strong> · Aplicação: <strong>{{ fluidType }}</strong>.
        </p>
        <button
          type="button"
          class="border border-[#d6b685] px-3 py-1.5 font-mono text-[11px] text-[#f4e6cf]"
          @click="submitted = false; emit('close')"
        >
          Concluir
        </button>
      </div>

      <form v-else class="mt-4 space-y-3" @submit.prevent="submitDemo">
        <label class="block text-xs text-[#b5bdcd]">
          Empresa / Engenharia
          <input
            v-model="company"
            data-testid="quote-input-company"
            type="text"
            required
            placeholder="Ex.: Indústria Beta Ltda."
            class="mt-1 w-full border border-[#2c3140] bg-[#090b10] px-3 py-2 text-xs text-white outline-none focus:border-[#d6b685]"
          />
        </label>
        <label class="block text-xs text-[#b5bdcd]">
          E-mail corporativo
          <input
            v-model="email"
            type="email"
            required
            placeholder="engenharia@empresa.com"
            class="mt-1 w-full border border-[#2c3140] bg-[#090b10] px-3 py-2 text-xs text-white outline-none focus:border-[#d6b685]"
          />
        </label>
        <label class="block text-xs text-[#b5bdcd]">
          Fluido de aplicação
          <select
            v-model="fluidType"
            class="mt-1 w-full border border-[#2c3140] bg-[#090b10] px-3 py-2 text-xs text-white outline-none focus:border-[#d6b685]"
          >
            <option>Água Industrial / Vapor</option>
            <option>Ar Comprimido / Gases Inertes</option>
            <option>Processo Químico Neutro</option>
          </select>
        </label>
        <button
          type="submit"
          data-testid="quote-submit-btn"
          class="w-full border border-[#d6b685] bg-[#d6b685] py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#0b0d12] transition-opacity hover:opacity-90"
        >
          Registrar Solicitação Demo
        </button>
      </form>
    </div>
  </div>
</template>
