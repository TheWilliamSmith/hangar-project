import { refreshFlagSchema } from './query'
import { z } from './zod'

export const changesQuerySchema = z.object({
  refresh: refreshFlagSchema,
})

export type ChangesQuery = z.infer<typeof changesQuerySchema>
