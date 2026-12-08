import { describe, expect, it } from 'vitest'
import { errorMessage } from '../../../../app/utils/ui/errors'

describe('errorMessage', () => {
  it('reads the API error message first', () => {
    expect(errorMessage({ data: { message: 'Path does not exist' } })).toBe('Path does not exist')
    expect(errorMessage(new Error('Network error'))).toBe('Network error')
    expect(errorMessage(null)).toBe('Something went wrong')
  })
})
