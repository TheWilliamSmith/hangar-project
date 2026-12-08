import { describe, expect, it } from 'vitest'
import { activityRamp, chartSeries, chartTokens } from '../../../../app/utils/charts/palette'
import { accentPalette, type Accent } from '../../../../app/utils/settings/accent'
import { colorBlindDistance, colorDistance, contrastRatio, lightness } from '../../../../app/utils/ui/color'

const SAMPLE_ACCENTS: Accent[] = ['orange', 'rose', 'pink', 'violet', 'indigo', 'blue', 'teal', 'graphite', '#10b981', '#eab308', '#19c4e6', '#f65555', '#000000', '#ffffff']

function pairs<T>(items: T[]): [T, T][] {
  return items.flatMap((item, index) => items.slice(index + 1).map(other => [item, other] as [T, T]))
}

describe('chartSeries', () => {
  it('keeps blue and teal next to the default orange', () => {
    expect(chartSeries(accentPalette('orange')).slice(0, 3).map(pair => pair.light)).toEqual(['#f26a1b', '#257de0', '#00b894'])
  })

  it('replaces the colors too close to the accent', () => {
    expect(chartSeries(accentPalette('blue')).slice(0, 3).map(pair => pair.light)).toEqual(['#2563eb', '#00b894', '#f26a1b'])
  })

  it('leaves a gray accent out of the categorical colors', () => {
    expect(chartSeries(accentPalette('graphite'))[0]!.light).toBe('#257de0')
  })

  it('keeps the first three series apart for every accent, in both themes', () => {
    for (const accent of SAMPLE_ACCENTS) {
      const series = chartSeries(accentPalette(accent)).slice(0, 3)
      for (const mode of ['light', 'dark'] as const) {
        for (const [first, second] of pairs(series.map(pair => pair[mode]))) {
          expect(colorDistance(first, second)).toBeGreaterThanOrEqual(0.15)
          expect(colorBlindDistance(first, second)).toBeGreaterThanOrEqual(0.08)
        }
      }
    }
  })

  it('puts every series color inside the readable lightness band', () => {
    for (const accent of SAMPLE_ACCENTS) {
      for (const pair of chartSeries(accentPalette(accent)).slice(0, 3)) {
        expect(lightness(pair.light)).toBeGreaterThanOrEqual(0.43)
        expect(lightness(pair.light)).toBeLessThanOrEqual(0.78)
        expect(lightness(pair.dark)).toBeGreaterThanOrEqual(0.48)
        expect(lightness(pair.dark)).toBeLessThanOrEqual(0.7)
      }
    }
  })

  it('always returns four colors for the stat cards', () => {
    for (const accent of SAMPLE_ACCENTS) {
      expect(chartSeries(accentPalette(accent))).toHaveLength(4)
    }
  })
})

describe('activityRamp', () => {
  it('goes from dark to light in the light theme and the reverse in the dark theme', () => {
    const ramp = activityRamp(accentPalette('teal'))
    const order = [ramp.active, ramp.recent, ramp.dormant, ramp.dead]

    for (let index = 1; index < order.length; index++) {
      expect(lightness(order[index]!.light)).toBeGreaterThan(lightness(order[index - 1]!.light))
      expect(lightness(order[index]!.dark)).toBeLessThan(lightness(order[index - 1]!.dark))
    }
  })
})

describe('chartTokens', () => {
  it('uses the accent for single color charts, even a gray one', () => {
    const tokens = chartTokens(accentPalette('violet'))

    expect(tokens['--chart-accent']).toMatch(/^light-dark\(#7c3aed, #[0-9a-f]{6}\)$/)
    expect(tokens['--chart-1']).toBe(tokens['--chart-accent'])
    expect(chartTokens(accentPalette('graphite'))['--chart-accent']).toMatch(/^light-dark\(#/)
  })

  it('pairs every activity color with the most readable ink', () => {
    for (const accent of SAMPLE_ACCENTS) {
      const tokens = chartTokens(accentPalette(accent))
      for (const status of ['active', 'recent', 'dormant', 'dead']) {
        const [light, dark] = /light-dark\((#\w+), (#\w+)\)/.exec(tokens[`--activity-${status}`]!)!.slice(1)
        const [inkLight, inkDark] = /light-dark\((#\w+), (#\w+)\)/.exec(tokens[`--activity-${status}-ink`]!)!.slice(1)
        expect(contrastRatio(light!, inkLight!)).toBeGreaterThanOrEqual(4.2)
        expect(contrastRatio(dark!, inkDark!)).toBeGreaterThanOrEqual(4.2)
      }
    }
  })
})
