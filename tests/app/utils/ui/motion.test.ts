import { afterEach, describe, expect, it, vi } from 'vitest'
import { easeOutCubic, interpolate, prefersReducedMotion, withViewTransition } from '../../../../app/utils/ui/motion'

describe('motion utils', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('eases out and clamps the progress', () => {
    expect(easeOutCubic(0)).toBe(0)
    expect(easeOutCubic(1)).toBe(1)
    expect(easeOutCubic(0.5)).toBeCloseTo(0.875)
    expect(easeOutCubic(-1)).toBe(0)
    expect(easeOutCubic(3)).toBe(1)
  })

  it('interpolates whole numbers in both directions', () => {
    expect(interpolate(0, 100, 0)).toBe(0)
    expect(interpolate(0, 100, 0.5)).toBe(88)
    expect(interpolate(0, 100, 1)).toBe(100)
    expect(interpolate(50, 10, 1)).toBe(10)
  })

  it('treats a missing window as reduced motion', () => {
    vi.stubGlobal('window', undefined)

    expect(prefersReducedMotion()).toBe(true)
  })

  it('follows the reduced motion preference', () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) })
    expect(prefersReducedMotion()).toBe(false)

    vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) })
    expect(prefersReducedMotion()).toBe(true)
  })

  it.each([
    ['full', false],
    ['reduced', true],
    ['off', true],
  ])('follows the %s animation setting of Hangar', (motion, expected) => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) })
    vi.stubGlobal('document', { documentElement: { dataset: { motion } } })

    expect(prefersReducedMotion()).toBe(expected)
  })

  it('applies the update directly without the view transition API', () => {
    const update = vi.fn()

    withViewTransition(update)

    expect(update).toHaveBeenCalledOnce()
  })

  it('wraps the update in a view transition when available', async () => {
    const update = vi.fn()
    const startViewTransition = vi.fn((callback: () => Promise<void>) => callback())
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) })
    vi.stubGlobal('document', { startViewTransition })

    withViewTransition(update)

    expect(startViewTransition).toHaveBeenCalledOnce()
    expect(update).toHaveBeenCalledOnce()
  })
})
