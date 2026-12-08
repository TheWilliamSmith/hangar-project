import { DomainError, type DomainErrorKind } from './domain-error'

export interface HttpErrorPayload {
  statusCode: number
  message: string
}

const statusByKind: Record<DomainErrorKind, number> = {
  not_found: 404,
  invalid_input: 400,
  invalid_path: 400,
  invalid_parent: 400,
  path_taken: 409,
  unavailable: 503,
  too_large: 413,
}

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002'
}

export function toHttpError(error: unknown): HttpErrorPayload | null {
  if (error instanceof DomainError) {
    return { statusCode: statusByKind[error.kind], message: error.message }
  }
  if (isUniqueConstraintError(error)) {
    return { statusCode: 409, message: 'A project with this path already exists' }
  }
  return null
}
