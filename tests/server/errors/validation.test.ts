import { describe, expect, it } from 'vitest'
import type { z } from 'zod'
import { formatValidationError } from '../../../server/errors/validation'
import { createProjectSchema } from '../../../shared/schemas/project'

function errorOf(schema: z.ZodType, input: unknown): z.ZodError {
  const result = schema.safeParse(input)
  if (result.success) {
    throw new Error('Expected a validation error')
  }
  return result.error
}

describe('formatValidationError', () => {
  it('returns the first issue prefixed with its field', () => {
    expect(formatValidationError(errorOf(createProjectSchema, { name: '', path: '/dev/hangar' }))).toBe('name: Name is required')
  })

  it('keeps nested paths', () => {
    expect(formatValidationError(errorOf(createProjectSchema, { name: 'a', path: '/dev/a', tags: ['a,b'] }))).toMatch(/^tags\.0: /)
  })

  it('returns the message alone for a root issue', () => {
    const error = errorOf(createProjectSchema, undefined)

    expect(formatValidationError(error)).toBe(error.issues[0]?.message)
  })
})
