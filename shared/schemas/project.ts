import { isHomeRelative } from '../utils/home'
import { projectLinksSchema } from './links'
import { projectNotesSchema } from './notes'
import { runCommandsSchema } from './run'
import { z } from './zod'

export const tagSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1)
  .max(32)
  .regex(/^[a-z0-9._-]+$/, 'Tags may only contain letters, digits, dots, dashes and underscores')

export const projectFields = {
  name: z.string().trim().min(1, 'Name is required').max(100),
  path: z
    .string()
    .trim()
    .min(1, 'Path is required')
    .max(1024)
    .refine(value => value.startsWith('/') || isHomeRelative(value), 'Path must be absolute or start with ~/'),
  parentId: z.string().min(1).nullable(),
  pinned: z.boolean(),
  tags: z
    .array(tagSchema)
    .max(20)
    .transform(tags => [...new Set(tags)]),
}

export const createProjectSchema = z.object({
  ...projectFields,
  parentId: projectFields.parentId.default(null),
  pinned: projectFields.pinned.default(false),
  tags: projectFields.tags.default([]),
})

export const updateProjectSchema = z.object({ ...projectFields, hideChanges: z.boolean(), archived: z.boolean(), links: projectLinksSchema, runCommands: runCommandsSchema, notes: projectNotesSchema }).partial()

export type CreateProjectInput = z.infer<typeof createProjectSchema>
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>
