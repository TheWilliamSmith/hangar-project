import type { Project, ProjectNode } from '../../shared/types/project'

export interface PaletteEntry {
  project: Project
  trail: string[]
  group: boolean
}

export function paletteEntries(nodes: ProjectNode[], trail: string[] = []): PaletteEntry[] {
  return nodes.flatMap(node => [
    { project: node, trail, group: node.children.length > 0 },
    ...paletteEntries(node.children, [...trail, node.name]),
  ])
}

function openedAt(project: Project): number {
  return project.lastOpenedAt ? new Date(project.lastOpenedAt).getTime() : 0
}

function compareDefault(a: PaletteEntry, b: PaletteEntry): number {
  return Number(b.project.pinned) - Number(a.project.pinned)
    || openedAt(b.project) - openedAt(a.project)
    || a.project.name.localeCompare(b.project.name)
}

function score(entry: PaletteEntry, query: string): number | null {
  const name = entry.project.name.toLowerCase()
  if (name === query) {
    return 0
  }
  if (name.startsWith(query)) {
    return 1
  }
  if (name.split(/[\s._-]+/).some(word => word.startsWith(query))) {
    return 2
  }
  if (name.includes(query)) {
    return 3
  }
  if (entry.project.tags.some(tag => tag.includes(query)) || entry.trail.some(part => part.toLowerCase().includes(query))) {
    return 4
  }
  if (entry.project.path.toLowerCase().includes(query)) {
    return 5
  }
  return null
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
    .sort((a, b) => openedAt(b) - openedAt(a))
    .slice(0, limit)
}
