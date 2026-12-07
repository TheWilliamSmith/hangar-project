export const STATS_RANGES = ['7d', '30d', '90d', '12m'] as const

export type StatsRange = (typeof STATS_RANGES)[number]

export const ACTIVITY_STATUSES = ['active', 'recent', 'dormant', 'dead'] as const

export type ActivityStatus = (typeof ACTIVITY_STATUSES)[number]

export type StatsBucket = 'day' | 'week'

export interface ActivityPoint {
  start: string
  commits: number
  activeProjects: number
}

export interface ProjectActivity {
  projectId: string
  commits: number
  previousCommits: number
  tracked: boolean
  lastCommitAt: string | null
  lastActivityAt: string | null
  status: ActivityStatus
}

export interface ActivitySeries {
  projectId: string
  values: number[]
}

export interface ActivityEvent {
  kind: 'commit' | 'open'
  projectId: string
  at: string
  message: string | null
}

export interface StatsTotals {
  commits: number
  previousCommits: number
  committedProjects: number
  previousCommittedProjects: number
  opened: number
  tracked: number
  projects: number
}

export interface ProjectStats {
  range: StatsRange
  bucket: StatsBucket
  generatedAt: string
  timeline: ActivityPoint[]
  totals: StatsTotals
  projects: ProjectActivity[]
  topSeries: ActivitySeries[]
  otherValues: number[]
  punchcard: number[]
  recent: ActivityEvent[]
}
