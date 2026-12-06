export const OPEN_TARGETS = ['vscode', 'warp-tab', 'warp-window'] as const

export type OpenTarget = (typeof OPEN_TARGETS)[number]

export interface OpenResult {
  url: string
}
