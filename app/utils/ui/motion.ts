import { nextTick } from 'vue'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

export function easeOutCubic(progress: number): number {
  const clamped = Math.min(Math.max(progress, 0), 1)
  return 1 - (1 - clamped) ** 3
}

export function interpolate(from: number, to: number, progress: number): number {
  return Math.round(from + (to - from) * easeOutCubic(progress))
}

const STILL_MOTIONS = new Set(['reduced', 'off'])

function chosenMotion(): string {
  return typeof document === 'undefined' ? '' : document.documentElement?.dataset.motion ?? ''
}

export function prefersReducedMotion(): boolean {
  return typeof window === 'undefined'
    || STILL_MOTIONS.has(chosenMotion())
    || typeof window.matchMedia !== 'function'
    || window.matchMedia(REDUCED_MOTION).matches
}

export function withViewTransition(update: () => void): void {
  if (typeof document === 'undefined' || typeof document.startViewTransition !== 'function' || prefersReducedMotion()) {
    update()
    return
  }
  document.startViewTransition(async () => {
    update()
    await nextTick()
  })
}
