import { describe, expect, it } from 'vitest'
import { ACCENT_PRESETS, accentPalette, accentStyle, contrastRatio, isAccent, isAccentPreset, mixColors, textOn } from '../../../app/utils/accent'

describe('isAccent', () => {
  it('accepts presets and lowercase six digit hex colors', () => {
    expect(isAccent('blue')).toBe(true)
    expect(isAccent('#7c5cff')).toBe(true)
  })

  it('rejects anything that could inject css', () => {
    expect(isAccent('#7C5CFF')).toBe(false)
    expect(isAccent('#fff')).toBe(false)
    expect(isAccent('red; background: url(x)')).toBe(false)
    expect(isAccent('#7c5cff;')).toBe(false)
    expect(isAccent('constructor')).toBe(false)
    expect(isAccent(undefined)).toBe(false)
  })

  it('only treats own keys as presets', () => {
    expect(isAccentPreset('toString')).toBe(false)
    expect(isAccentPreset('teal')).toBe(true)
  })
})

describe('mixColors', () => {
  it('blends each channel by the weight', () => {
    expect(mixColors('#000000', '#ffffff', 0.5)).toBe('#808080')
    expect(mixColors('#336699', '#ffffff', 0)).toBe('#336699')
    expect(mixColors('#336699', '#ffffff', 1)).toBe('#ffffff')
  })
})

describe('textOn', () => {
  it('picks the ink with the best contrast', () => {
    expect(textOn('#2563eb')).toBe('#ffffff')
    expect(textOn('#d4d4d8')).toBe('#17171a')
    expect(textOn('#fde047')).toBe('#17171a')
  })

  it('measures contrast symmetrically', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21)
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21)
  })
})

describe('accentPalette', () => {
  it('uses the tuned shades of a preset', () => {
    expect(accentPalette('violet')).toEqual({ light: '#7c3aed', dark: '#a78bfa', onLight: '#ffffff', onDark: '#17171a' })
  })

  it('lifts a custom color for the dark theme', () => {
    const palette = accentPalette('#7c5cff')

    expect(palette.light).toBe('#7c5cff')
    expect(palette.dark).toBe(mixColors('#7c5cff', '#ffffff', 0.22))
  })

  it('keeps readable text on every preset', () => {
    for (const preset of Object.keys(ACCENT_PRESETS) as (keyof typeof ACCENT_PRESETS)[]) {
      const palette = accentPalette(preset)
      expect(contrastRatio(palette.light, palette.onLight)).toBeGreaterThanOrEqual(3)
      expect(contrastRatio(palette.dark, palette.onDark)).toBeGreaterThanOrEqual(3)
    }
  })
})

describe('accentStyle', () => {
  it('writes the four custom properties', () => {
    expect(accentStyle('blue')).toBe('--accent-light: #2563eb; --accent-dark: #60a5fa; --on-accent-light: #ffffff; --on-accent-dark: #17171a')
  })
})
