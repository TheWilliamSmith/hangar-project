import { describe, expect, it } from 'vitest'
import { statsQuerySchema } from '../../shared/schemas/stats'

describe('statsQuerySchema', () => {
  it('applies the defaults', () => {
    expect(statsQuerySchema.parse({})).toEqual({ range: '30d', tz: 0, refresh: false })
  })

  it('parses the query string values', () => {
    expect(statsQuerySchema.parse({ range: '12m', tz: '-120', refresh: '1' })).toEqual({ range: '12m', tz: -120, refresh: true })
  })

  it.each([
    ['an unknown range', { range: '5y' }],
    ['a fractional offset', { tz: '1.5' }],
    ['an offset beyond 14 hours', { tz: '841' }],
    ['a text offset', { tz: 'utc' }],
    ['an unknown refresh flag', { refresh: 'yes' }],
  ])('rejects %s', (_, input) => {
    expect(statsQuerySchema.safeParse(input).success).toBe(false)
  })
})
