import type { Project } from '../../../shared/types/project'

export interface PaletteEntry {
  project: Project
  trail: string[]
  group: boolean
}
