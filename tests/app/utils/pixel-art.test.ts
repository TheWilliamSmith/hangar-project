import { describe, expect, it } from 'vitest'
import { cellsToPath, ditherDensity, ditherMask } from '../../../app/utils/pixel-art'

describe('pixel art', () => {
  const options = { start: 2, span: 8, slope: 0.5 }

  it('grows the dither density from empty to solid along a slanted edge', () => {
    expect(ditherDensity(2, 0, options)).toBe(0)
    expect(ditherDensity(6, 0, options)).toBe(0.5)
    expect(ditherDensity(7, 2, options)).toBe(0.5)
    expect(ditherDensity(20, 0, options)).toBe(1)
  })

  it('fills half of the cells at half density', () => {
    const mask = ditherMask({ start: 0, span: 1, slope: 0 })
    const half = ditherMask({ start: -500, span: 1000, slope: 0 })
    let filled = 0
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        filled += half(x, y) ? 1 : 0
        expect(mask(x + 4, y)).toBe(true)
      }
    }
    expect(filled).toBe(8)
  })

  it('merges filled cells of a row into runs', () => {
    const filled = (x: number, y: number) => y === 0 ? x !== 2 : x === 1

    expect(cellsToPath(4, 2, filled, 10, 5)).toBe('M10 5h2v1h-2zM13 5h1v1h-1zM11 6h1v1h-1z')
  })
})
