import type { HealthReport } from '../../shared/types/health'

export interface HealthChecker {
  check(): Promise<HealthReport>
}

export interface DatabaseProbe {
  isReachable(): Promise<boolean>
}
