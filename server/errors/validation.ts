import type { z } from 'zod'

export function formatValidationError(error: z.ZodError): string {
  const issue = error.issues[0]
  if (!issue) {
    return 'Invalid input'
  }
  return issue.path.length > 0 ? `${issue.path.join('.')}: ${issue.message}` : issue.message
}
