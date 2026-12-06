export type HealthStatus = 'ok' | 'degraded'

export interface HealthReport {
  status: HealthStatus
  projectsRootReadable: boolean
}

export interface HealthChecker {
  check(): Promise<HealthReport>
}
