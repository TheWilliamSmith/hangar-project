import type { Project } from '../../../shared/types/project'

export interface ProjectEditorOptions {
  onChange?: () => void
  onRemoved?: (project: Project) => void
}
