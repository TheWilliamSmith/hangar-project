import type { CreateProjectInput, UpdateProjectInput } from '../../shared/schemas/project'
import type { OpenResult, OpenTarget } from '../../shared/types/launch'
import type { Project, ProjectNode } from '../../shared/types/project'
import type { Settings } from '../../shared/types/settings'

export interface ProjectRecord {
  id: string
  name: string
  path: string
  parentId: string | null
  pinned: boolean
  hideChanges: boolean
  tags: string
  links: string
  runCommands: string
  notes: string
  notesUpdatedAt: Date | null
  archivedAt: Date | null
  lastOpenedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface ProjectData {
  name: string
  path: string
  parentId: string | null
  pinned: boolean
  hideChanges: boolean
  tags: string
  links: string
  runCommands: string
  notes: string
  notesUpdatedAt: Date | null
  archivedAt: Date | null
}

export interface ProjectRepository {
  findAll(): Promise<ProjectRecord[]>
  findById(id: string): Promise<ProjectRecord | null>
  findByPath(path: string): Promise<ProjectRecord | null>
  findChildren(id: string): Promise<ProjectRecord[]>
  create(data: ProjectData): Promise<ProjectRecord>
  update(id: string, data: Partial<ProjectData>): Promise<ProjectRecord>
  markOpened(id: string, at: Date): Promise<ProjectRecord>
  delete(id: string): Promise<void>
}

export interface PathValidator {
  resolve(path: string): Promise<string>
}

export interface ProjectService {
  list(): Promise<ProjectNode[]>
  get(id: string): Promise<Project>
  create(input: CreateProjectInput): Promise<Project>
  update(id: string, input: UpdateProjectInput): Promise<Project>
  remove(id: string): Promise<void>
  open(id: string, target: OpenTarget, settings: Settings): Promise<OpenResult>
}
