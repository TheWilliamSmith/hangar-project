import { CONFIG_APP, CONFIG_VERSION, MAX_CONFIG_PROJECTS } from '../types/config'
import { projectLinksSchema } from './links'
import { projectNotesSchema } from './notes'
import { projectFields } from './project'
import { runCommandsSchema } from './run'
import { updateSettingsSchema } from './settings'
import { z } from './zod'

const NOT_A_CONFIG = 'This file is not a Hangar config export'

export const configProjectSchema = z.object({
  name: projectFields.name,
  path: projectFields.path,
  parentPath: projectFields.path.nullable(),
  pinned: projectFields.pinned,
  hideChanges: z.boolean(),
  archived: z.boolean(),
  tags: projectFields.tags,
  links: projectLinksSchema,
  runCommands: runCommandsSchema,
  notes: projectNotesSchema,
})

export const configFileSchema = z.object({
  app: z.literal(CONFIG_APP, NOT_A_CONFIG),
  version: z.literal(CONFIG_VERSION, `Only version ${CONFIG_VERSION} config exports can be imported`),
  exportedAt: z.string().max(64),
  settings: updateSettingsSchema,
  projects: z
    .array(configProjectSchema)
    .max(MAX_CONFIG_PROJECTS)
    .refine(projects => new Set(projects.map(project => project.path)).size === projects.length, 'Each project path must appear once'),
}, NOT_A_CONFIG)

export const importConfigSchema = z.object({
  config: configFileSchema,
  apply: z.boolean().default(false),
})

export type ConfigProject = z.infer<typeof configProjectSchema>
export type ConfigFile = z.infer<typeof configFileSchema>
export type ImportConfigInput = z.infer<typeof importConfigSchema>
