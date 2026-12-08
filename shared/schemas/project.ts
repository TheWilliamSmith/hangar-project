import { z } from 'zod'
import { projectLinksSchema } from './links'
import { projectNotesSchema } from './notes'
import { runCommandsSchema } from './run'

export const tagSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1)
  .max(32)
  .regex(/^[a-z0-9._-]+$/, 'Tags may only contain letters, digits, dots, dashes and underscores')

const fields = {
  name: z.string().trim().min(1, 'Name is required').max(100),
  path: z
    .string()
    .trim()
    .min(1, 'Path is required')
    .max(1024)
    .refine(value => value.startsWith('/'), 'Path must be absolute'),
  parentId: z.string().min(1).nullable(),
  pinned: z.boolean(),
  tags: z
    .array(tagSchema)
    .max(20)
    .transform(tags => [...new Set(tags)]),
}

export const createProjectSchema = z.object({
  ...fields,
  parentId: fields.parentId.default(null),
  pinned: fields.pinned.default(false),
  tags: fields.tags.default([]),
})

export const updateProjectSchema = z.object({ ...fields, hideChanges: z.boolean(), links: projectLinksSchema, runCommands: runCommandsSchema, notes: projectNotesSchema }).partial()

export type CreateProjectInput = z.infer<typeof createProjectSchema>
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>
