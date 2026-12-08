import { describe, expect, it } from 'vitest'
import { recentLimit } from '../../../../app/utils/settings/sidebar'

describe('sidebar utils', () => {
  it.each([
    ['hidden', 0],
    ['five', 5],
    ['ten', 10],
  ] as const)('lists %s recent projects as %i entries', (size, limit) => {
    expect(recentLimit(size)).toBe(limit)
  })
})
