import type { ChangesSnapshot, ProjectChanges, RepositoryChanges } from '../../shared/types/changes'

export interface WorkingTreeInspector {
  inspect(path: string): Promise<RepositoryChanges | null>
}

export interface ChangesRequest {
  refresh: boolean
}

export interface ChangesSnapshots {
  read(request: ChangesRequest, load: () => Promise<ProjectChanges[]>): Promise<ChangesSnapshot>
}

export interface ChangesService {
  list(): Promise<ProjectChanges[]>
  snapshot(request: ChangesRequest): Promise<ChangesSnapshot>
}
