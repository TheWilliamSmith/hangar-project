import { DEFAULT_SETTINGS, VSCODE_WINDOWS, type Settings, type VscodeWindow } from '../../shared/types/settings'
import type { SettingsRecord } from '../types/settings'

function isVscodeWindow(value: string): value is VscodeWindow {
  return VSCODE_WINDOWS.some(option => option === value)
}

export function toSettings(record: SettingsRecord | null): Settings {
  if (!record) {
    return DEFAULT_SETTINGS
  }
  return {
    vscodeWindow: isVscodeWindow(record.vscodeWindow) ? record.vscodeWindow : DEFAULT_SETTINGS.vscodeWindow,
  }
}
