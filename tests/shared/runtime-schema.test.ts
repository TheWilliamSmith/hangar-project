import { describe, expect, it } from 'vitest'
import { relaunchSchema, stopSchema } from '../../shared/schemas/runtime'

describe('stopSchema', () => {
  it('accepts everything, one stack or one container of a stack', () => {
    expect(stopSchema.parse({})).toEqual({})
    expect(stopSchema.parse({ key: 'compose:api:/dev/api' })).toEqual({ key: 'compose:api:/dev/api' })
    expect(stopSchema.parse({ key: 'compose:api:/dev/api', container: 'abcdef012345' })).toEqual({ key: 'compose:api:/dev/api', container: 'abcdef012345' })
  })

  it.each([
    ['a container without its stack', { container: 'abcdef012345' }],
    ['a container name', { key: 'k', container: 'api-db-1' }],
    ['an empty key', { key: '' }],
  ])('rejects %s', (_, input) => {
    expect(stopSchema.safeParse(input).success).toBe(false)
  })
})

describe('relaunchSchema', () => {
  it('requires a key', () => {
    expect(relaunchSchema.safeParse({}).success).toBe(false)
    expect(relaunchSchema.safeParse({ key: 'x'.repeat(2049) }).success).toBe(false)
  })
})
