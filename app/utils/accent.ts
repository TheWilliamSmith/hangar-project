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

export interface AccentPalette {
  light: string
  dark: string
  onLight: string
  onDark: string
}

const HEX = /^#[0-9a-f]{6}$/
const WHITE = '#ffffff'
const INK = '#17171a'
const DARK_LIFT = 0.22

export function isAccentPreset(value: unknown): value is AccentPreset {
  return typeof value === 'string' && Object.hasOwn(ACCENT_PRESETS, value)
}

export function isAccent(value: unknown): value is Accent {
  return isAccentPreset(value) || (typeof value === 'string' && HEX.test(value))
}

function channels(hex: string): number[] {
  return [1, 3, 5].map(start => Number.parseInt(hex.slice(start, start + 2), 16))
}

function toHex(values: number[]): string {
  return `#${values.map(value => Math.round(value).toString(16).padStart(2, '0')).join('')}`
}

export function mixColors(color: string, other: string, weight: number): string {
  const target = channels(other)
  return toHex(channels(color).map((value, index) => value + ((target[index] ?? value) - value) * weight))
}

function luminance(hex: string): number {
  const [red = 0, green = 0, blue = 0] = channels(hex).map((value) => {
    const channel = value / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

export function contrastRatio(first: string, second: string): number {
  const [high, low] = [luminance(first), luminance(second)].sort((a, b) => b - a)
  return ((high ?? 0) + 0.05) / ((low ?? 0) + 0.05)
}

export function textOn(background: string): string {
  return contrastRatio(background, WHITE) >= contrastRatio(background, INK) ? WHITE : INK
}

export function accentPalette(accent: Accent): AccentPalette {
  const { light, dark } = isAccentPreset(accent)
    ? ACCENT_PRESETS[accent]
    : { light: accent, dark: mixColors(accent, WHITE, DARK_LIFT) }
  return { light, dark, onLight: textOn(light), onDark: textOn(dark) }
}

export function accentStyle(accent: Accent): string {
  const palette = accentPalette(accent)
  return [
    `--accent-light: ${palette.light}`,
    `--accent-dark: ${palette.dark}`,
    `--on-accent-light: ${palette.onLight}`,
    `--on-accent-dark: ${palette.onDark}`,
  ].join('; ')
}
