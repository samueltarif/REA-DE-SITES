import type { StudioConfig, StudioPresetId } from '../core/types'

export const STUDIO_PRESETS: Record<StudioPresetId, StudioConfig> = {
  'industrial-light': {
    id: 'industrial-light',
    label: 'Industrial Claro',
    description: 'Fundo editorial claro com softboxes largas e sombras suaves para catálogo.',
    backgroundHex: '#eef1f5',
    floorHex: '#0b0e15',
    floorOpacity: 0.16,
    exposure: 0.98,
    envIntensity: 0.88,
    envRotationDeg: 28,
    keyIntensity: 1.85,
    keyColor: '#fff9ef',
    fillIntensity: 1.15,
    rimIntensity: 0.95,
    underIntensity: 0.58,
    bloomEnabled: false,
    bloomThreshold: 1.55,
    bloomStrength: 0.12,
    bloomRadius: 0.3,
    useNeutralEnv: false
  },
  'industrial-dark': {
    id: 'industrial-dark',
    label: 'Industrial Escuro',
    description: 'Estúdio escuro cinematográfico com luz de recorte e sombras suaves preservando detalhe.',
    backgroundHex: '#0b0e15',
    floorHex: '#000000',
    floorOpacity: 0.26,
    exposure: 1.0,
    envIntensity: 0.92,
    envRotationDeg: 42,
    keyIntensity: 2.05,
    keyColor: '#fff4e4',
    fillIntensity: 1.15,
    rimIntensity: 1.65,
    underIntensity: 0.80,
    bloomEnabled: false,
    bloomThreshold: 6.5,
    bloomStrength: 0.05,
    bloomRadius: 0.18,
    useNeutralEnv: false
  },
  'technical-neutral': {
    id: 'technical-neutral',
    label: 'Técnico Neutro',
    description: 'Iluminação neutra D65 equilibrada para inspeção cromática e validação dimensional.',
    backgroundHex: '#20242c',
    floorHex: '#05070b',
    floorOpacity: 0.24,
    exposure: 1.0,
    envIntensity: 1.05,
    envRotationDeg: 0,
    keyIntensity: 1.75,
    keyColor: '#ffffff',
    fillIntensity: 1.25,
    rimIntensity: 0.85,
    underIntensity: 0.68,
    bloomEnabled: false,
    bloomThreshold: 1.6,
    bloomStrength: 0.08,
    bloomRadius: 0.25,
    useNeutralEnv: true
  }
}

export function cloneStudioPreset(id: StudioPresetId): StudioConfig {
  return { ...STUDIO_PRESETS[id] }
}
