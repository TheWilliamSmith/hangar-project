import type { ProjectInsight } from '../../shared/types/insight'
import type { Project, ProjectNode } from '../../shared/types/project'
import { flattenNodes, flattenTree } from './tree'

export interface ProjectStats {
  projects: number
  groups: number
  pinned: number
  openedThisWeek: number
}

export interface GroupOption {
  id: string
  label: string
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export function flattenProjects(nodes: ProjectNode[]): ProjectNode[] {
  return flattenNodes(nodes)
}

export function findProject(nodes: ProjectNode[], id: string): ProjectNode | null {
  return flattenProjects(nodes).find(project => project.id === id) ?? null
}

export function projectPagePath(id: string): string {
  return `/projects/${encodeURIComponent(id)}`
}

export function ancestorsOf(nodes: ProjectNode[], id: string): ProjectNode[] {
  const all = flattenProjects(nodes)
  const byId = new Map(all.map(project => [project.id, project]))
  const chain: ProjectNode[] = []
  let parentId = byId.get(id)?.parentId ?? null
  while (parentId && chain.length < all.length) {
    const parent = byId.get(parentId)
    if (!parent) {
      break
    }
    chain.unshift(parent)
    parentId = parent.parentId
  }
  return chain
}

export function descendantIds(node: ProjectNode): string[] {
  return flattenProjects(node.children).map(project => project.id)
}

export function isGroup(node: ProjectNode): boolean {
  return node.children.length > 0
}

export interface CardGroup {
  group: ProjectNode | null
  projects: ProjectNode[]
  children: CardGroup[]
  total: number
}

function leavesOf(nodes: ProjectNode[]): ProjectNode[] {
  return nodes.filter(node => !isGroup(node))
}

function cardGroup(group: ProjectNode | null, nodes: ProjectNode[]): CardGroup {
  const projects = leavesOf(nodes)
  const children = nodes.filter(isGroup).map(child => cardGroup(child, child.children))
  const total = children.reduce((sum, child) => sum + child.total, projects.length)
  return { group, projects, children, total }
}

export function cardGroups(nodes: ProjectNode[]): CardGroup[] {
  const standalone = leavesOf(nodes)
  const own = standalone.length ? [cardGroup(null, standalone)] : []
  return [...nodes.filter(isGroup).map(group => cardGroup(group, group.children)), ...own]
}

export function groupIds(nodes: ProjectNode[]): string[] {
  return flattenProjects(nodes).filter(isGroup).map(node => node.id)
}

export function groupOptions(nodes: ProjectNode[], excludedId: string | null): GroupOption[] {
  const excluded = new Set<string>()
  const target = excludedId ? findProject(nodes, excludedId) : null
  if (target) {
    excluded.add(target.id)
    descendantIds(target).forEach(id => excluded.add(id))
  }
  return flattenTree(nodes)
    .filter(item => !excluded.has(item.node.id))
    .map(item => ({ id: item.node.id, label: `${'\u00A0'.repeat(item.depth * 3)}${item.node.name}` }))
}

type ExtraTerms = (project: Project) => string[]

function matches(project: Project, query: string, extraTerms: ExtraTerms): boolean {
  return [project.name, project.path, ...project.tags, ...extraTerms(project)]
    .some(value => value.toLowerCase().includes(query))
}

export function filterProjectTree(nodes: ProjectNode[], query: string, extraTerms: ExtraTerms = () => []): ProjectNode[] {
  const normalized = query.trim().toLowerCase()
  if (!normalized) {
    return nodes
  }
  return nodes.flatMap((node) => {
    if (matches(node, normalized, extraTerms)) {
      return [node]
    }
    const children = filterProjectTree(node.children, normalized, extraTerms)
    return children.length > 0 ? [{ ...node, children }] : []
  })
}

export const EMPTY_INSIGHT: ProjectInsight = { stacks: [], branch: null, remote: null }

export function displayPath(path: string): string {
  return path.replace(/^\/(?:Users|home)\/[^/]+(?=\/|$)/, '~')
}

export function projectMeta(project: Project, branch: string | null, now: Date): string {
  const opened = project.lastOpenedAt ? `opened ${formatRelativeTime(project.lastOpenedAt, now)}` : 'never opened'
  return branch ? `${branch} · ${opened}` : opened
}

export function relativePath(path: string, parentPath: string | null): string {
  if (parentPath && path.startsWith(`${parentPath}/`)) {
    return path.slice(parentPath.length + 1)
  }
  return path
}

export function computeProjectStats(nodes: ProjectNode[], now: Date): ProjectStats {
  const all = flattenProjects(nodes)
  return {
    projects: all.length,
    groups: all.filter(isGroup).length,
    pinned: all.filter(project => project.pinned).length,
    openedThisWeek: all.filter(
      project => project.lastOpenedAt !== null && now.getTime() - new Date(project.lastOpenedAt).getTime() <= WEEK_MS,
    ).length,
  }
}

export function parseTagInput(value: string): string[] {
  return value
    .split(/[\s,]+/)
    .map(tag => tag.trim())
    .filter(Boolean)
}

export function folderName(path: string): string {
  return path.replace(/\/+$/, '').split('/').pop() ?? ''
}

export function formatDateTime(date: string): string {
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date))
}

export function formatRelativeTime(date: string, now: Date): string {
  const seconds = Math.round((now.getTime() - new Date(date).getTime()) / 1000)
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'short' })
  for (const [unit, size] of units) {
    if (seconds >= size) {
      return formatter.format(-Math.floor(seconds / size), unit)
    }
  }
  return 'just now'
}

export function errorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = (error as { data?: { message?: unknown } }).data
    if (typeof data?.message === 'string' && data.message) {
      return data.message
    }
  }
  if (error instanceof Error && error.message) {
    return error.message
  }
  return 'Something went wrong'
}
