import type { ImportSkip } from './scan'

export const CONFIG_APP = 'hangar'

export const CONFIG_VERSION = 1

export const MAX_CONFIG_PROJECTS = 2000

export const MAX_CONFIG_BYTES = 16 * 1024 * 1024

export interface ConfigImportResult {
  created: number
  updated: number
  skipped: ImportSkip[]
  applied: boolean
}
