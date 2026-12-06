export type HealthStatus = 'ok' | 'degraded'

export interface HealthReport {
  status: HealthStatus
  projectsRootReadable: boolean
  databaseReachable: boolean
}

export interface HealthChecker {
  check(): Promise<HealthReport>
}

export interface DatabaseProbe {
  isReachable(): Promise<boolean>
}
