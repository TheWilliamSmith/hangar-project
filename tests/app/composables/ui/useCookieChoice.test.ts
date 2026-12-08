import { describe, expect, it } from 'vitest'
import { useCookieChoice } from '../../../../app/composables/ui/useCookieChoice'

const RANGES = ['7d', '30d', '12m'] as const

describe('useCookieChoice', () => {
  it('starts on the fallback, remembers a valid choice and ignores an unknown one', () => {
    const range = useCookieChoice('test-range', RANGES, '30d')
    expect(range.value).toBe('30d')

    range.value = '12m'
    expect(useCookieChoice('test-range', RANGES, '30d').value).toBe('12m')

    const loose = useCookieChoice<string>('test-range', RANGES, '30d')
    loose.value = '5y'
    expect(useCookieChoice('test-range', RANGES, '30d').value).toBe('30d')
  })
})
