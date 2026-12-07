export type HealthStatus = 'ok' | 'degraded'

export const FOLDER_STATES = ['available', 'missing', 'invalid'] as const

export type FolderState = (typeof FOLDER_STATES)[number]

export interface HealthReport {
  status: HealthStatus
  projectsRootReadable: boolean
  databaseReachable: boolean
  folders: Record<string, FolderState>
}
