const WHITE = '#ffffff'
const INK = '#17171a'

function channels(hex: string): number[] {
  return [1, 3, 5].map(start => Number.parseInt(hex.slice(start, start + 2), 16))
}

function toHex(values: number[]): string {
  return `#${values.map(value => Math.round(value).toString(16).padStart(2, '0')).join('')}`
}

function linear(hex: string): number[] {
  return channels(hex).map((value) => {
    const channel = value / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
}

export function mixColors(color: string, other: string, weight: number): string {
  const target = channels(other)
  return toHex(channels(color).map((value, index) => value + ((target[index] ?? value) - value) * weight))
}

export function lighten(color: string, weight: number): string {
  return mixColors(color, WHITE, weight)
}

export function darken(color: string, weight: number): string {
  return mixColors(color, '#000000', weight)
}

function luminance(hex: string): number {
  const [red = 0, green = 0, blue = 0] = linear(hex)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

export function contrastRatio(first: string, second: string): number {
  const [high, low] = [luminance(first), luminance(second)].sort((a, b) => b - a)
  return ((high ?? 0) + 0.05) / ((low ?? 0) + 0.05)
}

export function textOn(background: string): string {
  return contrastRatio(background, WHITE) >= contrastRatio(background, INK) ? WHITE : INK
}

const COLOR_BLINDNESS = [
  [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
]

function oklab(hex: string): number[] {
  return linearToOklab(linear(hex))
}

function linearToOklab([red = 0, green = 0, blue = 0]: number[]): number[] {
  const [l, m, s] = [
    0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue,
    0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue,
    0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue,
  ].map(Math.cbrt) as [number, number, number]
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

export function lightness(hex: string): number {
  return oklab(hex)[0] ?? 0
}

export function chroma(hex: string): number {
  const [, a = 0, b = 0] = oklab(hex)
  return Math.hypot(a, b)
}

function fromOklab([lightness = 0, a = 0, b = 0]: number[]): number[] {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

function encode(values: number[]): string {
  return toHex(values.map((value) => {
    const channel = Math.min(1, Math.max(0, value))
    return 255 * (channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055)
  }))
}

function inGamut(values: number[]): boolean {
  return values.every(value => value >= -0.0001 && value <= 1.0001)
}

export function withLightness(color: string, target: number): string {
  const [, a = 0, b = 0] = oklab(color)
  let low = 0
  let high = 1
  if (inGamut(fromOklab([target, a, b]))) {
    return encode(fromOklab([target, a, b]))
  }
  for (let step = 0; step < 20; step++) {
    const middle = (low + high) / 2
    if (inGamut(fromOklab([target, a * middle, b * middle]))) {
      low = middle
    }
    else {
      high = middle
    }
  }
  return encode(fromOklab([target, a * low, b * low]))
}

export function fitLightness(color: string, min: number, max: number): string {
  const current = lightness(color)
  const margin = (max - min) / 20
  return current < min || current > max ? withLightness(color, Math.min(max - margin, Math.max(min + margin, current))) : color
}

export function colorDistance(first: string, second: string): number {
  const a = oklab(first)
  const b = oklab(second)
  return Math.hypot(...a.map((value, index) => value - (b[index] ?? 0)))
}

export function colorBlindDistance(first: string, second: string): number {
  const [a, b] = [linear(first), linear(second)]
  return Math.min(...COLOR_BLINDNESS.map((matrix) => {
    const simulate = (values: number[]) => linearToOklab(matrix.map(row => Math.min(1, Math.max(0, row.reduce((sum, weight, index) => sum + weight * (values[index] ?? 0), 0)))))
    const [left, right] = [simulate(a), simulate(b)]
    return Math.hypot(...left.map((value, index) => value - (right[index] ?? 0)))
  }))
}
