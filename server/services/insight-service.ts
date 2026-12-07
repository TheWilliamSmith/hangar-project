import type { ProjectInsight, ProjectInsights } from '../../shared/types/insight'
import type { GitInspector, InsightService } from '../types/insight'
import type { PathValidator, ProjectRepository } from '../types/project'
import type { StackDetector } from '../types/stack'

const EMPTY: ProjectInsight = { stacks: [], branch: null, remote: null }

export function createInsightService(
  repository: ProjectRepository,
  paths: PathValidator,
  detector: StackDetector,
  git: GitInspector,
): InsightService {
  async function inspect(path: string): Promise<ProjectInsight> {
    const resolved = await paths.resolve(path).catch(() => null)
    if (!resolved) {
      return EMPTY
    }
    const [stacks, branch, remote] = await Promise.all([detector.detect(resolved), git.branch(resolved), git.remote(resolved)])
    return { stacks, branch, remote }
  }

  return {
    async list(): Promise<ProjectInsights> {
      const projects = await repository.findAll()
      const insights = await Promise.all(projects.map(project => inspect(project.path)))
      return Object.fromEntries(projects.map((project, index) => [project.id, insights[index] ?? EMPTY]))
    },
  }
}
