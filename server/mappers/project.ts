import type { z } from 'zod'
import { projectLinksSchema } from '../../shared/schemas/links'
import { runCommandsSchema } from '../../shared/schemas/run'
import type { ProjectLink } from '../../shared/types/links'
import type { Project, ProjectNode } from '../../shared/types/project'
import type { ProjectRecord } from '../types/project'

const TAG_SEPARATOR = ','

export function serializeTags(tags: string[]): string {
  return tags.join(TAG_SEPARATOR)
}

export function parseTags(tags: string): string[] {
  return tags ? tags.split(TAG_SEPARATOR) : []
}

export function serializeList(list: unknown[]): string {
  return list.length ? JSON.stringify(list) : ''
}

function parseList<T>(raw: string, schema: z.ZodType<T[]>): T[] {
  if (!raw) {
    return []
  }
  try {
    const parsed = schema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : []
  }
  catch {
    return []
  }
}

export function parseLinks(raw: string): ProjectLink[] {
  return parseList(raw, projectLinksSchema)
}

export function parseRunCommands(raw: string): string[] {
  return parseList(raw, runCommandsSchema)
}

export function toProject(record: ProjectRecord): Project {
  return {
    id: record.id,
    name: record.name,
    path: record.path,
    parentId: record.parentId,
    pinned: record.pinned,
    hideChanges: record.hideChanges,
    tags: parseTags(record.tags),
    links: parseLinks(record.links),
    runCommands: parseRunCommands(record.runCommands),
    notes: record.notes,
    notesUpdatedAt: record.notesUpdatedAt?.toISOString() ?? null,
    archivedAt: record.archivedAt?.toISOString() ?? null,
    lastOpenedAt: record.lastOpenedAt?.toISOString() ?? null,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  }
}

export function toProjectTree(records: ProjectRecord[]): ProjectNode[] {
  const projects = records.map(toProject)
  const build = (parentId: string | null): ProjectNode[] =>
    projects
      .filter(project => project.parentId === parentId)
      .map(project => ({ ...project, children: build(project.id) }))
  return build(null)
}
