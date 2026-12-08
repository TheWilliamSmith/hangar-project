import { describe, expect, it } from 'vitest'
import { clampPage, PAGE_SIZE, pageCount, pageItems, pageOffset, pageRange } from '../../../../app/utils/ui/pagination'

const items = Array.from({ length: 23 }, (_, index) => index + 1)

describe('pagination', () => {
  it('shows ten items per page', () => {
    expect(PAGE_SIZE).toBe(10)
  })

  it('counts at least one page', () => {
    expect(pageCount(0)).toBe(1)
    expect(pageCount(10)).toBe(1)
    expect(pageCount(11)).toBe(2)
    expect(pageCount(23)).toBe(3)
  })

  it('keeps the page inside the available pages', () => {
    expect(clampPage(0, 3)).toBe(1)
    expect(clampPage(5, 3)).toBe(3)
    expect(clampPage(Number.NaN, 3)).toBe(1)
    expect(clampPage(2, 3)).toBe(2)
  })

  it('slices the items of a page', () => {
    expect(pageOffset(3)).toBe(20)
    expect(pageItems(items, 1)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(pageItems(items, 3)).toEqual([21, 22, 23])
  })

  it('describes the items shown on a page', () => {
    expect(pageRange(23, 1)).toEqual({ first: 1, last: 10, total: 23 })
    expect(pageRange(23, 3)).toEqual({ first: 21, last: 23, total: 23 })
    expect(pageRange(0, 1)).toEqual({ first: 0, last: 0, total: 0 })
  })
})
