import { tagSchema } from '../../../shared/schemas/project'
import type { Project, ProjectNode } from '../../../shared/types/project'
import type { TagCount, TagInput, TagOption } from '../../types/project/tags'
import { nameScore } from '../ui/match'
import { filterTree, flattenProjects } from './projects'

export const TAG_QUERY_KEY = 'tags'

const TAG_SEPARATOR = ','

const MAX_SELECTED_TAGS = 20

const INPUT_SEPARATORS = /[\s,]+/

const PREFIX_SCORE = 1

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

export function tagIssue(query: string): string | null {
  if (!query.trim()) {
    return null
  }
  return tagSchema.safeParse(query).error?.issues[0]?.message ?? null
}

export function splitTagInput(value: string): TagInput {
  const parts = value.split(INPUT_SEPARATORS)
  const rest = parts.pop() ?? ''
  return { complete: parts.filter(Boolean), rest }
}

export function tagOptions(tags: TagCount[], picked: string[], query: string, limit: number): TagOption[] {
  const normalized = query.trim().toLowerCase()
  const known = [...tags, ...picked.filter(tag => !tags.some(item => item.tag === tag)).map(tag => ({ tag, count: 0 }))]
  const ranked = known
    .flatMap((item) => {
      const score = normalized ? nameScore(item.tag, normalized) : 0
      return score === null ? [] : [{ item, score }]
    })
    .sort((a, b) => a.score - b.score || b.item.count - a.item.count || a.item.tag.localeCompare(b.item.tag))
    .slice(0, limit)
  const options: TagOption[] = ranked.map(({ item }) => ({ kind: 'tag', tag: item.tag, count: item.count, picked: picked.includes(item.tag) }))
  const parsed = tagSchema.safeParse(normalized)
  if (!parsed.success || known.some(item => item.tag === parsed.data)) {
    return options
  }
  const created: TagOption = { kind: 'create', tag: parsed.data }
  return ranked.some(({ score }) => score <= PREFIX_SCORE) ? [...options, created] : [created, ...options]
}
