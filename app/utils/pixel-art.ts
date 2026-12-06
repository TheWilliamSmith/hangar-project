export type CellTest = (x: number, y: number) => boolean

export interface DitherOptions {
  start: number
  span: number
  slope: number
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export function ditherDensity(x: number, y: number, options: DitherOptions): number {
  return Math.min(1, Math.max(0, (x - options.start - y * options.slope) / options.span))
}

export function ditherMask(options: DitherOptions): CellTest {
  return (x, y) => ditherDensity(x, y, options) > ((BAYER[(y % 4) * 4 + (x % 4)] ?? 0) + 0.5) / BAYER.length
}

export function cellsToPath(columns: number, rows: number, filled: CellTest, offsetX = 0, offsetY = 0): string {
  const commands: string[] = []
  for (let y = 0; y < rows; y++) {
    let x = 0
    while (x < columns) {
      if (!filled(x, y)) {
        x++
        continue
      }
      const start = x
      while (x < columns && filled(x, y)) {
        x++
      }
      commands.push(`M${start + offsetX} ${y + offsetY}h${x - start}v1h${start - x}z`)
    }
  }
  return commands.join('')
}
