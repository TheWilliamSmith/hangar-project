import { z } from 'zod'
import { createProjectSchema } from './project'

export const importProjectsSchema = z.object({
  items: z
    .array(createProjectSchema.pick({ name: true, path: true }))
    .min(1, 'Select at least one project')
    .max(500),
})

export type ImportProjectsInput = z.infer<typeof importProjectsSchema>
