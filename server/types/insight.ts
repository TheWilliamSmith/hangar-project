import type { ProjectInsights } from '../../shared/types/insight'

export interface GitInspector {
  branch(path: string): Promise<string | null>
}

export interface InsightService {
  list(): Promise<ProjectInsights>
}
