import type { ProjectInsights, RemoteRepository } from '../../shared/types/insight'

export interface GitInspector {
  branch(path: string): Promise<string | null>
  remote(path: string): Promise<RemoteRepository | null>
}

export interface InsightService {
  list(): Promise<ProjectInsights>
}
