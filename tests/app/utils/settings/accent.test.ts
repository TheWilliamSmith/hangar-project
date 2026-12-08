import { describe, expect, it } from 'vitest'
import { ACCENT_PRESETS, accentPalette, accentStyle, isAccent, isAccentPreset } from '../../../../app/utils/settings/accent'
import { contrastRatio, lightness } from '../../../../app/utils/ui/color'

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

describe('accentPalette', () => {
  it('uses the tuned shades of a preset', () => {
    expect(accentPalette('violet')).toEqual({ light: '#7c3aed', dark: '#a78bfa', onLight: '#ffffff', onDark: '#17171a' })
  })

  it('lifts a custom color for the dark theme', () => {
    const palette = accentPalette('#7c5cff')

    expect(palette.light).toBe('#7c5cff')
    expect(lightness(palette.dark)).toBeCloseTo(lightness('#7c5cff') + 0.08, 2)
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
  it('starts with the accent and its text colors', () => {
    expect(accentStyle('blue')).toMatch(/^--accent-light: #2563eb; --accent-dark: #60a5fa; --on-accent-light: #ffffff; --on-accent-dark: #17171a; /)
  })

  it('makes the accent the first chart color and the activity ramp', () => {
    const style = accentStyle('#10b981')

    expect(style).toContain('--chart-1: light-dark(#10b981, #')
    expect(style).toContain('--activity-recent: light-dark(')
    expect(style).toContain('--activity-dead-ink: light-dark(')
  })

  it('only emits safe declarations', () => {
    for (const declaration of accentStyle('#7c5cff').split('; ')) {
      expect(declaration).toMatch(/^--[a-z0-9-]+: (#[0-9a-f]{6}|light-dark\(#[0-9a-f]{6}, #[0-9a-f]{6}\))$/)
    }
  })
})
