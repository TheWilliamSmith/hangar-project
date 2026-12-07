export interface Project {
  id: string
  name: string
  path: string
  parentId: string | null
  pinned: boolean
  hideChanges: boolean
  tags: string[]
  lastOpenedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface ProjectNode extends Project {
  children: ProjectNode[]
}
