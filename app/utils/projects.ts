import type { Project, ProjectNode } from '../../shared/types/project'

export interface ProjectStats {
  projects: number
  groups: number
  pinned: number
  openedThisWeek: number
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export function flattenProjects(nodes: ProjectNode[]): Project[] {
  return nodes.flatMap(node => [node, ...node.children])
}

export function computeProjectStats(nodes: ProjectNode[], now: Date): ProjectStats {
  const all = flattenProjects(nodes)
  return {
    projects: all.length,
    groups: nodes.filter(node => node.children.length > 0).length,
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
