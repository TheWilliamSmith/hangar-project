import { describe, expect, it } from 'vitest'
import { isPending } from '../../../../app/utils/ui/fetch'

describe('isPending', () => {
  it('waits while the request has not settled', () => {
    expect(isPending('idle')).toBe(true)
    expect(isPending('pending')).toBe(true)
    expect(isPending('success')).toBe(false)
    expect(isPending('error')).toBe(false)
  })
})
