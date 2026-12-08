import { describe, expect, it } from 'vitest'
import { chroma, colorBlindDistance, colorDistance, contrastRatio, darken, fitLightness, lighten, lightness, mixColors, textOn, withLightness } from '../../../../app/utils/ui/color'

describe('mixColors', () => {
  it('blends each channel by the weight', () => {
    expect(mixColors('#000000', '#ffffff', 0.5)).toBe('#808080')
    expect(mixColors('#336699', '#ffffff', 0)).toBe('#336699')
    expect(mixColors('#336699', '#ffffff', 1)).toBe('#ffffff')
  })

  it('lightens towards white and darkens towards black', () => {
    expect(lighten('#000000', 0.5)).toBe('#808080')
    expect(darken('#ffffff', 0.5)).toBe('#808080')
  })
})

describe('contrast', () => {
  it('measures contrast symmetrically', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21)
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21)
  })

  it('picks the ink with the best contrast', () => {
    expect(textOn('#2563eb')).toBe('#ffffff')
    expect(textOn('#d4d4d8')).toBe('#17171a')
    expect(textOn('#fde047')).toBe('#17171a')
  })
})

describe('colorDistance', () => {
  it('is zero for the same color and grows with the difference', () => {
    expect(colorDistance('#2563eb', '#2563eb')).toBe(0)
    expect(colorDistance('#000000', '#ffffff')).toBeCloseTo(1, 2)
    expect(colorDistance('#2563eb', '#257de0')).toBeLessThan(colorDistance('#2563eb', '#f26a1b'))
  })
})

describe('lightness', () => {
  it('moves a color into a lightness band and keeps colors already inside', () => {
    expect(fitLightness('#2563eb', 0.43, 0.78)).toBe('#2563eb')
    expect(lightness(fitLightness('#fde047', 0.43, 0.78))).toBeLessThanOrEqual(0.78)
    expect(lightness(fitLightness('#1e1b4b', 0.43, 0.78))).toBeGreaterThanOrEqual(0.43)
  })

  it('keeps the hue while changing the lightness', () => {
    const lifted = withLightness('#7c3aed', 0.75)

    expect(lightness(lifted)).toBeCloseTo(0.75, 2)
    expect(chroma(lifted)).toBeGreaterThan(0.1)
  })
})

describe('colorBlindDistance', () => {
  it('finds colors that look alike without red-green vision', () => {
    expect(colorBlindDistance('#6a4ce2', '#257de0')).toBeLessThan(0.06)
    expect(colorBlindDistance('#f26a1b', '#257de0')).toBeGreaterThan(0.2)
  })
})
