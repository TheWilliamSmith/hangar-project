import { shortcutSettingsSchema } from '../../shared/schemas/settings'
import { DEFAULT_SETTINGS, VSCODE_WINDOWS, type Settings, type ShortcutSettings, type VscodeWindow } from '../../shared/types/settings'
import type { SettingsRecord } from '../types/settings'

function isVscodeWindow(value: string): value is VscodeWindow {
  return VSCODE_WINDOWS.some(option => option === value)
}

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw)
  }
  catch {
    return null
  }
}

function parseShortcuts(raw: string): ShortcutSettings {
  const parsed = shortcutSettingsSchema.safeParse(parseJson(raw))
  return { ...DEFAULT_SETTINGS.shortcuts, ...(parsed.success ? parsed.data : {}) }
}

export function toSettings(record: SettingsRecord | null): Settings {
  if (!record) {
    return DEFAULT_SETTINGS
  }
  return {
    vscodeWindow: isVscodeWindow(record.vscodeWindow) ? record.vscodeWindow : DEFAULT_SETTINGS.vscodeWindow,
    shortcuts: parseShortcuts(record.shortcuts),
  }
}

export function toSettingsRecord(settings: Settings): SettingsRecord {
  return {
    vscodeWindow: settings.vscodeWindow,
    shortcuts: JSON.stringify(settings.shortcuts),
  }
}
