import type { AccentPalette, ColorPair } from '../../types/settings/accent'
import { chroma, colorBlindDistance, colorDistance, darken, fitLightness, lighten, textOn } from '../ui/color'

const CHART_CANDIDATES: ColorPair[] = [
  { light: '#257de0', dark: '#338ced' },
  { light: '#00b894', dark: '#00a888' },
  { light: '#6a4ce2', dark: '#9887ef' },
  { light: '#f26a1b', dark: '#e76624' },
  { light: '#e5486b', dark: '#f06a88' },
  { light: '#c99a06', dark: '#c19400' },
  { light: '#c2409e', dark: '#d963b5' },
]

const SERIES_COUNT = 4
const DISTINCT_COUNT = 3
const MIN_DISTANCE = 0.17
const MIN_COLOR_BLIND_DISTANCE = 0.08
const CHROMA_FLOOR = 0.1
const LIGHTNESS_BAND = { light: [0.43, 0.78], dark: [0.48, 0.7] } as const

const ACTIVITY_STEPS = {
  active: { light: (color: string) => darken(color, 0.45), dark: (color: string) => lighten(color, 0.4) },
  recent: { light: (color: string) => darken(color, 0.15), dark: (color: string) => darken(color, 0.05) },
  dormant: { light: (color: string) => lighten(color, 0.1), dark: (color: string) => darken(color, 0.25) },
  dead: { light: (color: string) => lighten(color, 0.4), dark: (color: string) => darken(color, 0.45) },
}

export type ActivityRamp = Record<keyof typeof ACTIVITY_STEPS, ColorPair>

function lightDark(pair: ColorPair): string {
  return `light-dark(${pair.light}, ${pair.dark})`
}

function seriesColor(palette: AccentPalette): ColorPair {
  return {
    light: fitLightness(palette.light, ...LIGHTNESS_BAND.light),
    dark: fitLightness(palette.dark, ...LIGHTNESS_BAND.dark),
  }
}

function separated(first: string, second: string): boolean {
  return colorDistance(first, second) >= MIN_DISTANCE && colorBlindDistance(first, second) >= MIN_COLOR_BLIND_DISTANCE
}

function distinct(chosen: ColorPair[], candidate: ColorPair): boolean {
  return chosen.every(pair => separated(pair.light, candidate.light) && separated(pair.dark, candidate.dark))
}

function pickDistinct(start: ColorPair[]): ColorPair[] {
  const chosen = [...start]
  for (const candidate of CHART_CANDIDATES) {
    if (chosen.length < SERIES_COUNT && distinct(chosen, candidate)) {
      chosen.push(candidate)
    }
  }
  return chosen
}

export function chartSeries(palette: AccentPalette): ColorPair[] {
  const accent = seriesColor(palette)
  const withAccent = Math.min(chroma(accent.light), chroma(accent.dark)) >= CHROMA_FLOOR ? pickDistinct([accent]) : []
  const chosen = withAccent.length >= DISTINCT_COUNT ? withAccent : pickDistinct([])
  const spare = CHART_CANDIDATES
    .filter(candidate => !chosen.includes(candidate))
    .sort((a, b) => Number(distinct([accent], b)) - Number(distinct([accent], a)))
  return [...chosen, ...spare].slice(0, SERIES_COUNT)
}

export function activityRamp(palette: AccentPalette): ActivityRamp {
  const entries = Object.entries(ACTIVITY_STEPS).map(([status, step]) => [status, { light: step.light(palette.light), dark: step.dark(palette.dark) }])
  return Object.fromEntries(entries) as ActivityRamp
}

export function chartTokens(palette: AccentPalette): Record<string, string> {
  const ramp = Object.entries(activityRamp(palette)).flatMap(([status, pair]) => [
    [`--activity-${status}`, lightDark(pair)],
    [`--activity-${status}-ink`, lightDark({ light: textOn(pair.light), dark: textOn(pair.dark) })],
  ])
  return Object.fromEntries([
    ['--chart-accent', lightDark(seriesColor(palette))],
    ...chartSeries(palette).map((pair, index) => [`--chart-${index + 1}`, lightDark(pair)]),
    ...ramp,
  ])
}
