import type { FolderState, HealthReport } from '../../shared/types/health'

export interface HealthChecker {
  check(): Promise<HealthReport>
}

export interface DatabaseProbe {
  isReachable(): Promise<boolean>
}

export interface FolderChecker {
  check(): Promise<Record<string, FolderState>>
}
