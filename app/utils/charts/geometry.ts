import type { Point } from '../../types/charts/geometry'

const NICE_STEPS = [1, 2, 2.5, 5, 10]

export function niceMax(value: number, ticks = 4): number {
  if (value <= 0) {
    return ticks
  }
  const rough = value / ticks
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step = (NICE_STEPS.find(candidate => candidate * magnitude >= rough) ?? 10) * magnitude
  return Math.max(step * ticks, ticks)
}

export function tickValues(max: number, ticks = 4): number[] {
  return Array.from({ length: ticks + 1 }, (_, index) => (max / ticks) * index)
}

export function toPoints(values: number[], width: number, height: number, max: number): Point[] {
  const step = values.length > 1 ? width / (values.length - 1) : 0
  const scale = max > 0 ? height / max : 0
  return values.map((value, index) => ({ x: index * step, y: height - value * scale }))
}

function slopes(points: Point[]): number[] {
  const secants = points.slice(1).map((point, index) => {
    const previous = points[index]!
    return (point.y - previous.y) / (point.x - previous.x || 1)
  })
  return points.map((_, index) => {
    if (index === 0) {
      return secants[0] ?? 0
    }
    if (index === points.length - 1) {
      return secants[index - 1] ?? 0
    }
    const before = secants[index - 1] ?? 0
    const after = secants[index] ?? 0
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  })
}

export function smoothPath(points: Point[]): string {
  if (!points.length) {
    return ''
  }
  const tangents = slopes(points)
  const [first, ...rest] = points
  return rest.reduce((path, point, index) => {
    const previous = points[index]!
    const third = (point.x - previous.x) / 3
    const c1 = { x: previous.x + third, y: previous.y + (tangents[index] ?? 0) * third }
    const c2 = { x: point.x - third, y: point.y - (tangents[index + 1] ?? 0) * third }
    return `${path} C${round(c1.x)},${round(c1.y)} ${round(c2.x)},${round(c2.y)} ${round(point.x)},${round(point.y)}`
  }, `M${round(first!.x)},${round(first!.y)}`)
}

export function areaPath(points: Point[], baseline: number): string {
  const line = smoothPath(points)
  if (!line) {
    return ''
  }
  return `${line} L${round(points.at(-1)!.x)},${baseline} L${round(points[0]!.x)},${baseline} Z`
}

export function nearestIndex(x: number, width: number, count: number): number {
  if (count <= 1 || width <= 0) {
    return 0
  }
  return Math.min(count - 1, Math.max(0, Math.round((x / width) * (count - 1))))
}

export function labelIndexes(count: number, wanted = 5): number[] {
  if (count <= wanted) {
    return Array.from({ length: count }, (_, index) => index)
  }
  return Array.from({ length: wanted }, (_, index) => Math.round((index * (count - 1)) / (wanted - 1)))
}

function round(value: number): number {
  return Math.round(value * 100) / 100
}
