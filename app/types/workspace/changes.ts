import type { ProjectChanges } from '../../../shared/types/changes'
import type { ProjectNode } from '../../../shared/types/project'

export interface ChangesEntry {
  project: ProjectNode
  changes: ProjectChanges
}

export interface ChangesView {
  entries: ChangesEntry[]
  hiddenCount: number
}

export interface ChangesSummary {
  projects: number
  files: number
  unpushed: number
}
