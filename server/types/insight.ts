import type { GitDetails } from '../../shared/types/details'
import type { ProjectInsight, ProjectInsights, RemoteRepository } from '../../shared/types/insight'

export interface GitInspector {
  branch(path: string): Promise<string | null>
  remote(path: string): Promise<RemoteRepository | null>
  details(path: string): Promise<GitDetails | null>
}

export type ProjectInspector = (resolvedPath: string) => Promise<ProjectInsight>

export interface InsightService {
  list(): Promise<ProjectInsights>
}
