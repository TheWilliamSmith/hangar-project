import { describe, expect, it } from 'vitest'
import { areaPath, labelIndexes, nearestIndex, niceMax, smoothPath, tickValues, toPoints } from '../../../../app/utils/charts/geometry'

describe('niceMax', () => {
  it.each([
    [0, 4],
    [3, 4],
    [7, 8],
    [9, 10],
    [37, 40],
    [101, 200],
    [294, 400],
  ])('rounds %i up to %i', (value, expected) => {
    expect(niceMax(value)).toBe(expected)
  })
})

describe('tickValues', () => {
  it('spreads the ticks from zero to the max', () => {
    expect(tickValues(40)).toEqual([0, 10, 20, 30, 40])
  })
})

describe('toPoints', () => {
  it('maps values to the plot box with zero at the bottom', () => {
    expect(toPoints([0, 5, 10], 100, 50, 10)).toEqual([
      { x: 0, y: 50 },
      { x: 50, y: 25 },
      { x: 100, y: 0 },
    ])
  })

  it('handles a single value and an empty scale', () => {
    expect(toPoints([3], 100, 50, 0)).toEqual([{ x: 0, y: 50 }])
  })
})

describe('smoothPath', () => {
  it('returns nothing without points', () => {
    expect(smoothPath([])).toBe('')
  })

  it('draws a cubic curve through every point', () => {
    const path = smoothPath([{ x: 0, y: 10 }, { x: 30, y: 0 }, { x: 60, y: 10 }])

    expect(path).toBe('M0,10 C10,6.67 20,0 30,0 C40,0 50,6.67 60,10')
  })

  it('stays flat on a flat line', () => {
    expect(smoothPath([{ x: 0, y: 5 }, { x: 30, y: 5 }])).toBe('M0,5 C10,5 20,5 30,5')
  })
})

describe('areaPath', () => {
  it('closes the line on the baseline', () => {
    expect(areaPath([{ x: 0, y: 5 }, { x: 30, y: 5 }], 40)).toBe('M0,5 C10,5 20,5 30,5 L30,40 L0,40 Z')
    expect(areaPath([], 40)).toBe('')
  })
})

describe('nearestIndex', () => {
  it('snaps a position to the closest bucket', () => {
    expect(nearestIndex(0, 300, 4)).toBe(0)
    expect(nearestIndex(140, 300, 4)).toBe(1)
    expect(nearestIndex(160, 300, 4)).toBe(2)
    expect(nearestIndex(-20, 300, 4)).toBe(0)
    expect(nearestIndex(500, 300, 4)).toBe(3)
    expect(nearestIndex(50, 0, 4)).toBe(0)
  })
})

describe('labelIndexes', () => {
  it('labels every bucket when there are few', () => {
    expect(labelIndexes(3)).toEqual([0, 1, 2])
  })

  it('spreads the labels and keeps both ends', () => {
    expect(labelIndexes(30)).toEqual([0, 7, 15, 22, 29])
  })
})
