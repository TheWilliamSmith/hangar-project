import { z } from './zod'

const groupKey = z.string().min(1).max(2048)

export const relaunchSchema = z.object({
  key: groupKey,
})

export const stopSchema = z
  .object({
    key: groupKey.optional(),
    container: z.string().regex(/^[a-f0-9]{12}$/, 'Invalid container id').optional(),
  })
  .refine(input => input.container === undefined || input.key !== undefined, 'A container is stopped from its group')

export type StopInput = z.infer<typeof stopSchema>
