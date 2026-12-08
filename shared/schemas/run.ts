import { MAX_RUN_COMMANDS, RUN_COMMAND_MAX_LENGTH } from '../types/run'
import { z } from './zod'

const HIDDEN_CHARACTERS = /[\p{Cc}\p{Zl}\p{Zp}\p{Bidi_Control}]/u

export const commandTextSchema = z
  .string()
  .refine(value => !HIDDEN_CHARACTERS.test(value), 'Command must be a single line without control characters')
  .refine(value => !value.includes('{{'), 'Command cannot contain "{{": Warp reads it as a parameter')

export const runCommandSchema = z
  .string()
  .trim()
  .min(1, 'Command is required')
  .max(RUN_COMMAND_MAX_LENGTH)
  .pipe(commandTextSchema)

export const runCommandsSchema = z.array(runCommandSchema).max(MAX_RUN_COMMANDS)

export const MAKE_TARGET_PATTERN = /^[A-Za-z0-9][\w.\-/]*$/

export const MAKE_TARGET_MAX_LENGTH = 80

export const makeTargetSchema = z.string().max(MAKE_TARGET_MAX_LENGTH).regex(MAKE_TARGET_PATTERN, 'Invalid make target')

export const runProjectSchema = z.object({
  target: makeTargetSchema.optional(),
})
