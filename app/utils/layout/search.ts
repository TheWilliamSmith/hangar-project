import type { Project, ProjectNode } from '../../../shared/types/project'
import type { PaletteEntry } from '../../types/layout/search'
import { openedTime } from '../project/projects'
import { nameScore } from '../ui/match'

export function paletteEntries(nodes: ProjectNode[], trail: string[] = []): PaletteEntry[] {
  return nodes.flatMap(node => [
    { project: node, trail, group: node.children.length > 0 },
    ...paletteEntries(node.children, [...trail, node.name]),
  ])
}

function compareDefault(a: PaletteEntry, b: PaletteEntry): number {
  return Number(b.project.pinned) - Number(a.project.pinned)
    || openedTime(b.project) - openedTime(a.project)
    || a.project.name.localeCompare(b.project.name)
}

function score(entry: PaletteEntry, query: string): number | null {
  const byName = nameScore(entry.project.name, query)
  if (byName !== null) {
    return byName
  }
  if (entry.project.tags.some(tag => tag.includes(query)) || entry.trail.some(part => part.toLowerCase().includes(query))) {
    return 5
  }
  return entry.project.path.toLowerCase().includes(query) ? 6 : null
}

export function searchEntries(entries: PaletteEntry[], query: string, limit: number): PaletteEntry[] {
  const normalized = query.trim().toLowerCase()
  if (!normalized) {
    return [...entries].sort(compareDefault).slice(0, limit)
  }
  return entries
    .flatMap((entry) => {
      const value = score(entry, normalized)
      return value === null ? [] : [{ entry, value }]
    })
    .sort((a, b) => a.value - b.value || compareDefault(a.entry, b.entry))
    .slice(0, limit)
    .map(item => item.entry)
}

export function recentProjects(projects: Project[], limit: number): Project[] {
  return projects
    .filter(project => project.lastOpenedAt !== null)
    .sort((a, b) => openedTime(b) - openedTime(a))
    .slice(0, limit)
}
