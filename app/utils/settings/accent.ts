import type { AccentPalette } from '../../types/settings/accent'
import { chartTokens } from '../charts/palette'
import { lightness, textOn, withLightness } from '../ui/color'

export const ACCENT_PRESETS = {
  orange: { label: 'Orange', light: '#f26a1b', dark: '#f47b31' },
  rose: { label: 'Rose', light: '#e11d48', dark: '#fb7185' },
  pink: { label: 'Pink', light: '#db2777', dark: '#f472b6' },
  violet: { label: 'Violet', light: '#7c3aed', dark: '#a78bfa' },
  indigo: { label: 'Indigo', light: '#4f46e5', dark: '#818cf8' },
  blue: { label: 'Blue', light: '#2563eb', dark: '#60a5fa' },
  teal: { label: 'Teal', light: '#0d9488', dark: '#2dd4bf' },
  graphite: { label: 'Graphite', light: '#3f3f46', dark: '#d4d4d8' },
} as const

export type AccentPreset = keyof typeof ACCENT_PRESETS

export type Accent = AccentPreset | `#${string}`

export const DEFAULT_ACCENT: AccentPreset = 'orange'

const HEX = /^#[0-9a-f]{6}$/
const DARK_LIFT = 0.08
const DARK_CEILING = 0.86

export function isAccentPreset(value: unknown): value is AccentPreset {
  return typeof value === 'string' && Object.hasOwn(ACCENT_PRESETS, value)
}

export function isAccent(value: unknown): value is Accent {
  return isAccentPreset(value) || (typeof value === 'string' && HEX.test(value))
}

export function accentPalette(accent: Accent): AccentPalette {
  const { light, dark } = isAccentPreset(accent)
    ? ACCENT_PRESETS[accent]
    : { light: accent, dark: withLightness(accent, Math.min(DARK_CEILING, Math.max(lightness(accent), lightness(accent) + DARK_LIFT))) }
  return { light, dark, onLight: textOn(light), onDark: textOn(dark) }
}

export function accentStyle(accent: Accent): string {
  const palette = accentPalette(accent)
  const tokens = {
    '--accent-light': palette.light,
    '--accent-dark': palette.dark,
    '--on-accent-light': palette.onLight,
    '--on-accent-dark': palette.onDark,
    ...chartTokens(palette),
  }
  return Object.entries(tokens).map(([name, value]) => `${name}: ${value}`).join('; ')
}
