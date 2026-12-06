import { describe, expect, it } from 'vitest'
import { importProjectsSchema } from '../../shared/schemas/scan'

describe('importProjectsSchema', () => {
  it('accepts a list of folders', () => {
    expect(importProjectsSchema.parse({ items: [{ name: ' api ', path: '/dev/api', pinned: true }] })).toEqual({
      items: [{ name: 'api', path: '/dev/api' }],
    })
  })

  it.each([
    ['an empty selection', { items: [] }],
    ['a relative path', { items: [{ name: 'api', path: 'dev/api' }] }],
    ['a missing name', { items: [{ path: '/dev/api' }] }],
  ])('rejects %s', (_, input) => {
    expect(importProjectsSchema.safeParse(input).success).toBe(false)
  })
})
