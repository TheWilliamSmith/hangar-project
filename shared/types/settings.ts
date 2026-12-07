export const VSCODE_WINDOWS = ['new', 'current'] as const

export type VscodeWindow = (typeof VSCODE_WINDOWS)[number]

export interface Settings {
  vscodeWindow: VscodeWindow
}

export const DEFAULT_SETTINGS: Settings = {
  vscodeWindow: 'new',
}
