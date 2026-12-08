import type { ProjectInsight, ProjectInsights } from '../../../shared/types/insight'
import type { GitInspector, InsightService, ProjectInspector } from '../../types/insight'
import type { PathValidator, ProjectRepository } from '../../types/project'
import type { StackDetector } from '../../types/stack'

export const EMPTY_INSIGHT: ProjectInsight = { stacks: [], branch: null, remote: null }

export function createProjectInspector(detector: StackDetector, git: GitInspector): ProjectInspector {
  return async (resolvedPath) => {
    const [stacks, branch, remote] = await Promise.all([detector.detect(resolvedPath), git.branch(resolvedPath), git.remote(resolvedPath)])
    return { stacks, branch, remote }
  }
}

export function createInsightService(
  repository: ProjectRepository,
  paths: PathValidator,
  inspect: ProjectInspector,
): InsightService {
  async function inspectPath(path: string): Promise<ProjectInsight> {
    const resolved = await paths.resolve(path).catch(() => null)
    return resolved ? inspect(resolved) : EMPTY_INSIGHT
  }

  return {
    async list(): Promise<ProjectInsights> {
      const projects = await repository.findAll()
      const insights = await Promise.all(projects.map(project => inspectPath(project.path)))
      return Object.fromEntries(projects.map((project, index) => [project.id, insights[index] ?? EMPTY_INSIGHT]))
    },
  }
}
