export type HealthTone = 'success' | 'warning' | 'danger'

export interface HealthSummary {
  tone: HealthTone
  label: string
}
