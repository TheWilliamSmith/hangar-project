export type StateTone = 'up' | 'warn' | 'down'

export interface RuntimeSummary {
  running: number
  stopped: number
  containers: number
  projects: number
  stoppable: number
}
