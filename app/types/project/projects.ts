import type { ProjectNode } from '../../../shared/types/project'

export interface ProjectStats {
  projects: number
  groups: number
  pinned: number
  openedThisWeek: number
}

export interface GroupOption {
  id: string
  label: string
}

export interface CardGroup {
  group: ProjectNode | null
  projects: ProjectNode[]
  children: CardGroup[]
  total: number
}
