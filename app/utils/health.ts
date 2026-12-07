import type { FolderState, HealthReport } from '../../shared/types/health'

export type HealthTone = 'success' | 'warning' | 'danger'

export interface HealthSummary {
  tone: HealthTone
  label: string
}

export const FOLDER_STATE_META: Record<FolderState, { label: string, short: string, hint: string }> = {
  available: { label: 'Folder found', short: 'Found', hint: 'The folder exists inside the projects root' },
  missing: { label: 'Folder missing', short: 'Missing', hint: 'The folder was moved, renamed or deleted' },
  invalid: { label: 'Folder unreadable', short: 'Unreadable', hint: 'The path is no longer a readable folder inside the projects root' },
}

export function folderStateOf(health: HealthReport | null | undefined, projectId: string): FolderState | null {
  return health?.folders?.[projectId] ?? null
}

export function folderIssueCount(health: HealthReport | null | undefined): number {
  return Object.values(health?.folders ?? {}).filter(state => state !== 'available').length
}

export function healthSummary(health: HealthReport | null | undefined): HealthSummary | null {
  if (!health) {
    return null
  }
  if (!health.projectsRootReadable) {
    return { tone: 'danger', label: 'Check projects root' }
  }
  if (!health.databaseReachable) {
    return { tone: 'danger', label: 'Database unreachable' }
  }
  const issues = folderIssueCount(health)
  if (issues > 0) {
    return { tone: 'warning', label: `${issues} project folder${issues === 1 ? '' : 's'} missing` }
  }
  return { tone: 'success', label: 'All systems healthy' }
}
