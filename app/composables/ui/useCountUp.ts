import type { MaybeRefOrGetter } from 'vue'
import { onBeforeUnmount, onMounted, ref, toValue, watch } from 'vue'
import { interpolate, prefersReducedMotion } from '../../utils/ui/motion'

const DURATION_MS = 700

export function useCountUp(target: MaybeRefOrGetter<number>) {
  const display = ref(toValue(target))
  const hydrating = useNuxtApp().isHydrating
  let frame = 0

  function animate(from: number, to: number): void {
    cancelAnimationFrame(frame)
    if (from === to || prefersReducedMotion()) {
      display.value = to
      return
    }
    const start = performance.now()
    const step = (time: number): void => {
      const progress = (time - start) / DURATION_MS
      display.value = interpolate(from, to, progress)
      if (progress < 1) {
        frame = requestAnimationFrame(step)
      }
    }
    frame = requestAnimationFrame(step)
  }

  onMounted(() => {
    if (!hydrating) {
      animate(0, toValue(target))
    }
  })

  watch(() => toValue(target), to => animate(display.value, to))

  onBeforeUnmount(() => cancelAnimationFrame(frame))

  return display
}
