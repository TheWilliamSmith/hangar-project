import { describe, expect, it } from 'vitest'
import { counted, formatCount, formatDateTime, formatRelativeTime } from '../../../../app/utils/ui/format'

const now = new Date('2026-12-06T12:00:00.000Z')

describe('format utils', () => {
  it('formats an absolute date', () => {
    expect(formatDateTime('2026-12-06T12:00:00.000Z')).toMatch(/Dec \d{1,2}, 2026/)
  })

  it.each([
    ['2026-12-06T11:59:30.000Z', 'just now'],
    ['2026-12-06T11:55:00.000Z', '5 min. ago'],
    ['2026-12-06T09:00:00.000Z', '3 hr. ago'],
    ['2026-12-05T12:00:00.000Z', 'yesterday'],
    ['2026-12-01T12:00:00.000Z', '5 days ago'],
  ])('formats %s as %s', (date, expected) => {
    expect(formatRelativeTime(date, now)).toBe(expected)
  })

  it('pluralizes counts', () => {
    expect(counted(1, 'script', 'scripts')).toBe('1 script')
    expect(counted(0, 'script', 'scripts')).toBe('0 scripts')
  })

  it('groups thousands and compacts big numbers', () => {
    expect(formatCount(1234)).toBe('1,234')
    expect(formatCount(12_345)).toBe('12.3K')
  })
})
