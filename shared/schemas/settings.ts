import { z } from 'zod'
import { VSCODE_WINDOWS } from '../types/settings'

export const updateSettingsSchema = z.object({
  vscodeWindow: z.enum(VSCODE_WINDOWS),
}).partial()

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>
