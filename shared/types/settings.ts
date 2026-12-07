export const VSCODE_WINDOWS = ['new', 'current'] as const

export type VscodeWindow = (typeof VSCODE_WINDOWS)[number]

export const SHORTCUTS = ['vscode', 'warp-tab', 'warp-window', 'run', 'remote', 'links', 'details'] as const

export type Shortcut = (typeof SHORTCUTS)[number]

export const SHORTCUT_PLACES = ['cards', 'table', 'sidebar'] as const

export type ShortcutPlace = (typeof SHORTCUT_PLACES)[number]

export type ShortcutSettings = Record<ShortcutPlace, Shortcut[]>

export interface Settings {
  vscodeWindow: VscodeWindow
  shortcuts: ShortcutSettings
}

export const DEFAULT_SETTINGS: Settings = {
  vscodeWindow: 'new',
  shortcuts: {
    cards: ['vscode', 'warp-tab'],
    table: ['vscode', 'warp-tab'],
    sidebar: ['vscode', 'warp-tab'],
  },
}
