import type { ProjectNode } from '../../../shared/types/project'
import type { DateStyle } from '../../utils/settings/appearance'

export interface ProjectStats {
  projects: number
  groups: number
  pinned: number
  openedThisWeek: number
}

export interface GroupOption {
  id: string
  name: string
  path: string
  trail: string[]
}

export interface RankedGroup extends GroupOption {
  fits: boolean
}

export interface CardGroup {
  group: ProjectNode | null
  projects: ProjectNode[]
  children: CardGroup[]
  total: number
}

export interface ProjectMetaOptions {
  branch: string | null
  opened: boolean
  now: Date
  dates: DateStyle
}
