import type { Project, ProjectNode } from '../../shared/types/project'
import type { ProjectRecord } from '../types/project'

const TAG_SEPARATOR = ','

export function serializeTags(tags: string[]): string {
  return tags.join(TAG_SEPARATOR)
}

export function parseTags(tags: string): string[] {
  return tags ? tags.split(TAG_SEPARATOR) : []
}

export function toProject(record: ProjectRecord): Project {
  return {
    id: record.id,
    name: record.name,
    path: record.path,
    parentId: record.parentId,
    pinned: record.pinned,
    tags: parseTags(record.tags),
    lastOpenedAt: record.lastOpenedAt?.toISOString() ?? null,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  }
}

export function toProjectTree(records: ProjectRecord[]): ProjectNode[] {
  const projects = records.map(toProject)
  const roots = projects.filter(project => project.parentId === null)
  return roots.map(root => ({
    ...root,
    children: projects.filter(project => project.parentId === root.id),
  }))
}
