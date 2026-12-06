import { z } from 'zod'
import { OPEN_TARGETS } from '../types/launch'

export const openProjectSchema = z.object({
  target: z.enum(OPEN_TARGETS),
})

export type OpenProjectInput = z.infer<typeof openProjectSchema>
