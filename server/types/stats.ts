import type { ProjectStats, StatsRange } from '../../shared/types/stats'

export interface CommitStamp {
  at: number
  message: string
}

export interface RepositoryHistory {
  headAt: number | null
  commits: CommitStamp[]
}

export interface HistoryReader {
  read(path: string): Promise<RepositoryHistory | null>
}

export interface CachedHistoryReader extends HistoryReader {
  clear(): void
}

export interface StatsRequest {
  range: StatsRange
  timezoneOffset: number
  refresh: boolean
}

export interface StatsService {
  get(request: StatsRequest): Promise<ProjectStats>
}
