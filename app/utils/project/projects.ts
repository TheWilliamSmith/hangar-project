import type { ProjectInsight } from '../../../shared/types/insight'
import type { Project, ProjectNode } from '../../../shared/types/project'
import { homeOf } from '../../../shared/utils/home'
import type { CardGroup, GroupOption, ProjectMetaOptions, ProjectStats } from '../../types/project/projects'
import type { ProjectSort } from '../settings/projects'
import { formatWhen } from '../ui/format'
import { flattenNodes } from '../ui/tree'

export const PROJECT_VIEWS = ['table', 'cards'] as const

export type ProjectView = (typeof PROJECT_VIEWS)[number]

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

export function isArchived(project: Project): boolean {
  return project.archivedAt !== null
}

export function withoutArchived(nodes: ProjectNode[]): ProjectNode[] {
  return nodes.flatMap(node => (isArchived(node) ? [] : [{ ...node, children: withoutArchived(node.children) }]))
}

export function archivedCount(nodes: ProjectNode[]): number {
  return flattenProjects(nodes).filter(isArchived).length
}

export function isGroup(node: ProjectNode): boolean {
  return node.children.length > 0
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

export function cardOrder(groups: CardGroup[], collapsed: Set<string>): ProjectNode[] {
  return groups.flatMap((entry) => {
    const own = entry.group ? [entry.group] : []
    const open = !entry.group || !collapsed.has(entry.group.id)
    return open ? [...own, ...cardOrder(entry.children, collapsed), ...entry.projects] : own
  })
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
  const walk = (list: ProjectNode[], trail: string[]): GroupOption[] => list.flatMap(node => (excluded.has(node.id)
    ? []
    : [{ id: node.id, name: node.name, path: node.path, trail }, ...walk(node.children, [...trail, node.name])]))
  return walk(nodes, [])
}

type ExtraTerms = (project: Project) => string[]

function matches(project: Project, query: string, extraTerms: ExtraTerms): boolean {
  return [project.name, project.path, ...project.tags, ...extraTerms(project)]
    .some(value => value.toLowerCase().includes(query))
}

export function filterTree(nodes: ProjectNode[], keep: (project: Project) => boolean): ProjectNode[] {
  return nodes.flatMap((node) => {
    if (keep(node)) {
      return [node]
    }
    const children = filterTree(node.children, keep)
    return children.length > 0 ? [{ ...node, children }] : []
  })
}

export function filterProjectTree(nodes: ProjectNode[], query: string, extraTerms: ExtraTerms = () => []): ProjectNode[] {
  const normalized = query.trim().toLowerCase()
  return normalized ? filterTree(nodes, node => matches(node, normalized, extraTerms)) : nodes
}

export const EMPTY_INSIGHT: ProjectInsight = { stacks: [], branch: null, remote: null }

export function displayPath(path: string): string {
  const home = homeOf(path)
  return home ? `~${path.slice(home.length)}` : path
}

export function projectMeta(project: Project, { branch, opened, now, dates }: ProjectMetaOptions): string {
  const openedLabel = project.lastOpenedAt ? `opened ${formatWhen(project.lastOpenedAt, now, dates)}` : 'never opened'
  return [branch, opened ? openedLabel : null].filter(Boolean).join(' · ')
}

export function openedTime(project: Project): number {
  return project.lastOpenedAt ? new Date(project.lastOpenedAt).getTime() : 0
}

const SORT_ORDERS: Record<ProjectSort, (a: Project, b: Project) => number> = {
  name: () => 0,
  opened: (a, b) => openedTime(b) - openedTime(a),
  created: (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
}

export function sortProjectTree(nodes: ProjectNode[], sort: ProjectSort): ProjectNode[] {
  return [...nodes]
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || SORT_ORDERS[sort](a, b) || a.name.localeCompare(b.name))
    .map(node => ({ ...node, children: sortProjectTree(node.children, sort) }))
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
