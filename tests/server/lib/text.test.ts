import { describe, expect, it } from 'vitest'
import { hasAsciiControl, isAsciiControl } from '../../../server/lib/text'

describe('text helpers', () => {
  it('spots ASCII control characters', () => {
    expect(isAsciiControl('\u0000')).toBe(true)
    expect(isAsciiControl('\u001f')).toBe(true)
    expect(isAsciiControl('\u007f')).toBe(true)
    expect(isAsciiControl(' ')).toBe(false)
    expect(isAsciiControl('é')).toBe(false)
  })

  it('finds a control character anywhere in a string', () => {
    expect(hasAsciiControl('feature/login')).toBe(false)
    expect(hasAsciiControl('main\u001b[31m')).toBe(true)
  })
})
