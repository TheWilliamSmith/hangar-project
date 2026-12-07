export type DomainErrorKind = 'not_found' | 'invalid_input' | 'invalid_path' | 'path_taken' | 'invalid_parent' | 'unavailable'

export class DomainError extends Error {
  constructor(
    readonly kind: DomainErrorKind,
    message: string,
  ) {
    super(message)
    this.name = 'DomainError'
  }
}
