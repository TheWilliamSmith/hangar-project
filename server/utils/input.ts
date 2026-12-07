import type { H3Event } from 'h3'
import type { z } from 'zod'
import { DomainError } from '../errors/domain-error'
import { formatValidationError } from '../errors/validation'

export async function readInput<T extends z.ZodType>(event: H3Event, schema: T): Promise<z.output<T>> {
  const result = schema.safeParse(await readBody(event))
  if (!result.success) {
    throw new DomainError('invalid_input', formatValidationError(result.error))
  }
  return result.data
}

export function readQueryInput<T extends z.ZodType>(event: H3Event, schema: T): z.output<T> {
  const result = schema.safeParse(getQuery(event))
  if (!result.success) {
    throw new DomainError('invalid_input', formatValidationError(result.error))
  }
  return result.data
}
