import { describe, expect, it } from 'vitest'
import { DomainError, type DomainErrorKind } from '../../../server/errors/domain-error'
import { toHttpError } from '../../../server/errors/http'

describe('toHttpError', () => {
  it.each<[DomainErrorKind, number]>([
    ['not_found', 404],
    ['invalid_input', 400],
    ['invalid_path', 400],
    ['invalid_parent', 400],
    ['path_taken', 409],
    ['unavailable', 503],
    ['too_large', 413],
  ])('maps %s to %i', (kind, statusCode) => {
    expect(toHttpError(new DomainError(kind, 'message'))).toEqual({ statusCode, message: 'message' })
  })

  it('maps a unique constraint error to 409', () => {
    expect(toHttpError({ code: 'P2002' })).toEqual({
      statusCode: 409,
      message: 'A project with this path already exists',
    })
  })

  it('ignores unknown errors', () => {
    expect(toHttpError(new Error('boom'))).toBeNull()
  })
})
