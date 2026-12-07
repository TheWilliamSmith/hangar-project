import type { ProjectChanges, RepositoryChanges } from '../../shared/types/changes'

export interface WorkingTreeInspector {
  inspect(path: string): Promise<RepositoryChanges | null>
}

export interface ChangesService {
  list(): Promise<ProjectChanges[]>
}
