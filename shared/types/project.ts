import type { ProjectLink } from './links'

export interface Project {
  id: string
  name: string
  path: string
  parentId: string | null
  pinned: boolean
  hideChanges: boolean
  tags: string[]
  links: ProjectLink[]
  runCommands: string[]
  notes: string
  notesUpdatedAt: string | null
  archivedAt: string | null
  lastOpenedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface ProjectNode extends Project {
  children: ProjectNode[]
}
