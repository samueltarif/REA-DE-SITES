export interface LifecycleHandlers {
  onResize: () => void
  onVisibility: (hidden: boolean) => void
  onIntersection: (offscreen: boolean) => void
  onContextLost: (event: Event) => void
  onContextRestored: () => void
}

/**
 * Binds ResizeObserver, IntersectionObserver, document visibility and WebGL
 * context events with a single cleanup callback.
 */
export function attachViewportLifecycle(
  canvas: HTMLCanvasElement,
  handlers: LifecycleHandlers
): () => void {
  const observeTarget = canvas.parentElement ?? canvas

  let resizeObserver: ResizeObserver | null = null
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(handlers.onResize)
    resizeObserver.observe(observeTarget)
  }

  let intersectionObserver: IntersectionObserver | null = null
  if (typeof IntersectionObserver !== 'undefined') {
    intersectionObserver = new IntersectionObserver((entries) => {
      const entry = entries[0]
      handlers.onIntersection(entry ? !entry.isIntersecting : false)
    })
    intersectionObserver.observe(canvas)
  }

  const onVis = () => handlers.onVisibility(document.hidden)
  document.addEventListener('visibilitychange', onVis)
  canvas.addEventListener('webglcontextlost', handlers.onContextLost)
  canvas.addEventListener('webglcontextrestored', handlers.onContextRestored)

  return () => {
    resizeObserver?.disconnect()
    intersectionObserver?.disconnect()
    document.removeEventListener('visibilitychange', onVis)
    canvas.removeEventListener('webglcontextlost', handlers.onContextLost)
    canvas.removeEventListener('webglcontextrestored', handlers.onContextRestored)
  }
}
