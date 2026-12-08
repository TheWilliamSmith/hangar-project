import { describe, expect, it } from 'vitest'
import { changesQuerySchema } from '../../shared/schemas/changes'

describe('changesQuerySchema', () => {
  it('reads the cached snapshot by default', () => {
    expect(changesQuerySchema.parse({})).toEqual({ refresh: false })
  })

  it('asks for a fresh check with refresh=1', () => {
    expect(changesQuerySchema.parse({ refresh: '1' })).toEqual({ refresh: true })
  })

  it('rejects an unknown refresh flag', () => {
    expect(changesQuerySchema.safeParse({ refresh: 'yes' }).success).toBe(false)
  })
})
