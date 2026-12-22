import Lenis from 'lenis'
import { onBeforeUnmount, onMounted, shallowRef } from 'vue'

/**
 * Initializes smooth Lenis scrolling on editorial pages while honoring
 * OS reduced-motion preferences.
 */
export function useLenisScroll() {
  const lenis = shallowRef<Lenis | null>(null)
  let rafId: number | null = null

  onMounted(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const instance = new Lenis({
      duration: 1.05,
      smoothWheel: true
    })
    lenis.value = instance

    const tick = (time: number) => {
      instance.raf(time)
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
  })

  onBeforeUnmount(() => {
    if (rafId !== null) cancelAnimationFrame(rafId)
    lenis.value?.destroy()
    lenis.value = null
  })

  return { lenis }
}
