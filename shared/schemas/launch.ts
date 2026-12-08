import { OPEN_TARGETS } from '../types/launch'
import { z } from './zod'

export const openProjectSchema = z.object({
  target: z.enum(OPEN_TARGETS),
})

export type OpenProjectInput = z.infer<typeof openProjectSchema>
