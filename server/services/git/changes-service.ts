import type { ProjectChanges, RepositoryChanges } from '../../../shared/types/changes'
import { mapWithLimit } from '../../lib/concurrency'
import type { ChangesService, WorkingTreeInspector } from '../../types/changes'
import type { PathValidator, ProjectRecord, ProjectRepository } from '../../types/project'

const INSPECT_CONCURRENCY = 4

export function hasPendingWork(changes: RepositoryChanges): boolean {
  return changes.fileCount > 0 || changes.unpushedCount > 0
}

export function createChangesService(
  repository: ProjectRepository,
  paths: PathValidator,
  inspector: WorkingTreeInspector,
): ChangesService {
  async function inspect(project: ProjectRecord): Promise<ProjectChanges | null> {
    const resolved = await paths.resolve(project.path).catch(() => null)
    const changes = resolved ? await inspector.inspect(resolved).catch(() => null) : null
    return changes && hasPendingWork(changes) ? { projectId: project.id, ...changes } : null
  }

  return {
    async list(): Promise<ProjectChanges[]> {
      const projects = await repository.findAll()
      const changes = await mapWithLimit(projects, INSPECT_CONCURRENCY, inspect)
      return changes.filter(item => item !== null)
    },
  }
}
