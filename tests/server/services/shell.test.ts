import { describe, expect, it } from 'vitest'
import { shellQuote } from '../../../server/services/shell'

describe('shellQuote', () => {
  it('wraps a value in single quotes and escapes embedded ones', () => {
    expect(shellQuote('/Users/me/my app/compose.yml')).toBe('\'/Users/me/my app/compose.yml\'')
    expect(shellQuote('it\'s; rm -rf ~ $(id)')).toBe('\'it\'\\\'\'s; rm -rf ~ $(id)\'')
  })
})
