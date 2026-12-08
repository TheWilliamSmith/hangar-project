import { tagSchema } from '../../../shared/schemas/project'
import type { Project, ProjectNode } from '../../../shared/types/project'
import type { TagCount } from '../../types/project/tags'
import { filterTree, flattenProjects } from './projects'

export const TAG_QUERY_KEY = 'tags'

const TAG_SEPARATOR = ','

const MAX_SELECTED_TAGS = 20

export function parseTagQuery(value: unknown): string[] {
  const raw = (Array.isArray(value) ? value : [value]).filter((item): item is string => typeof item === 'string')
  const tags = raw.flatMap(item => item.split(TAG_SEPARATOR)).flatMap((item) => {
    const parsed = tagSchema.safeParse(item)
    return parsed.success ? [parsed.data] : []
  })
  return [...new Set(tags)].slice(0, MAX_SELECTED_TAGS)
}

export function serializeTagQuery(tags: string[]): string | undefined {
  return tags.length ? tags.join(TAG_SEPARATOR) : undefined
}

export function toggledTags(selected: string[], tag: string): string[] {
  return selected.includes(tag) ? selected.filter(item => item !== tag) : [...selected, tag]
}

export function hasAllTags(project: Project, tags: string[]): boolean {
  return tags.every(tag => project.tags.includes(tag))
}

export function filterByTags(nodes: ProjectNode[], tags: string[]): ProjectNode[] {
  return tags.length ? filterTree(nodes, project => hasAllTags(project, tags)) : nodes
}

export function tagCounts(nodes: ProjectNode[], selected: string[] = []): TagCount[] {
  const counts = new Map<string, number>(selected.map(tag => [tag, 0]))
  for (const project of flattenProjects(nodes)) {
    for (const tag of project.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return [...counts]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}
