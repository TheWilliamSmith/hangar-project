import { SHORTCUTS, VSCODE_WINDOWS } from '../types/settings'
import { z } from './zod'

const shortcutList = z
  .array(z.enum(SHORTCUTS))
  .max(SHORTCUTS.length)
  .transform(list => SHORTCUTS.filter(shortcut => list.includes(shortcut)))

export const shortcutSettingsSchema = z.object({
  cards: shortcutList,
  table: shortcutList,
  sidebar: shortcutList,
}).partial()

export const updateSettingsSchema = z.object({
  vscodeWindow: z.enum(VSCODE_WINDOWS),
  shortcuts: shortcutSettingsSchema,
}).partial()

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>
