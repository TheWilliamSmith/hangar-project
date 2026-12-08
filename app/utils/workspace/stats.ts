import type { ProjectInsights } from '../../../shared/types/insight'
import type { ProjectNode } from '../../../shared/types/project'
import type { StackId } from '../../../shared/types/stack'
import { ACTIVITY_STATUSES, type ActivityStatus, type ProjectActivity, type ProjectStats, type StatsBucket, type StatsRange } from '../../../shared/types/stats'
import type { ChartSeries, Segment } from '../../types/charts/chart-data'
import type { RankedProjectRow, RemoteShareRow, StackShareRow } from '../../types/workspace/stats'
import type { RemoteKind, ShareRow } from '../../types/workspace/stats'
import { PROVIDER_NAMES } from '../project/shortcuts'
import { STACK_META, stackColor } from '../project/stacks'
import { counted, formatCount } from '../ui/format'

export const RANGE_LABELS: Record<StatsRange, { short: string, long: string, previous: string }> = {
  '7d': { short: '7 days', long: 'the last 7 days', previous: 'vs previous 7d' },
  '30d': { short: '30 days', long: 'the last 30 days', previous: 'vs previous 30d' },
  '90d': { short: '90 days', long: 'the last 90 days', previous: 'vs previous 90d' },
  '12m': { short: '12 months', long: 'the last 12 months', previous: 'vs previous 12m' },
}

export const STATUS_META: Record<ActivityStatus, { label: string, hint: string }> = {
  active: { label: 'Active', hint: 'Activity in the last 2 weeks' },
  recent: { label: 'Recent', hint: 'Last activity 2 weeks to 2 months ago' },
  dormant: { label: 'Dormant', hint: 'Last activity 2 to 6 months ago' },
  dead: { label: 'Dead', hint: 'No commit or opening for 6+ months' },
}

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export const REMOTE_KINDS: RemoteKind[] = ['github', 'gitlab', 'bitbucket', 'other', 'none']

export const REMOTE_LABELS: Record<RemoteKind, string> = { ...PROVIDER_NAMES, other: 'Other host', none: 'No remote' }

const SERIES_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)']

const REMOVED_PROJECT = 'Removed project'

export function percentDelta(current: number, previous: number): number | null {
  if (previous === 0) {
    return null
  }
  return Math.round(((current - previous) / previous) * 1000) / 10
}

export function share(count: number, total: number): number {
  return total > 0 ? Math.round((count / total) * 100) : 0
}

export function bucketLabel(start: string, bucket: StatsBucket): string {
  const date = new Date(`${start}T00:00:00Z`)
  const label = date.toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' })
  return bucket === 'week' ? `Week of ${label}` : label
}

export function activityCounts(projects: ProjectActivity[]): Record<ActivityStatus, number> {
  return Object.fromEntries(
    ACTIVITY_STATUSES.map(status => [status, projects.filter(project => project.status === status).length]),
  ) as Record<ActivityStatus, number>
}

export function mostActive(projects: ProjectActivity[], limit = 8): ProjectActivity[] {
  return projects
    .filter(project => project.commits > 0)
    .sort((a, b) => b.commits - a.commits)
    .slice(0, limit)
}

export function forgotten(projects: ProjectActivity[], limit = 6): ProjectActivity[] {
  const age = (project: ProjectActivity): number => (project.lastActivityAt ? Date.parse(project.lastActivityAt) : 0)
  return projects
    .filter(project => project.status === 'dead' || project.status === 'dormant')
    .sort((a, b) => age(a) - age(b))
    .slice(0, limit)
}

function rank<T extends string>(counts: Map<T, number>, total: number, limit: number): ShareRow<T>[] {
  return [...counts.entries()]
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([key, count]) => ({ key, count, share: share(count, total) }))
}

export function stackMix(ids: string[], insights: ProjectInsights, limit = 7): ShareRow<StackId>[] {
  const counts = new Map<StackId, number>()
  for (const id of ids) {
    for (const stack of insights[id]?.stacks ?? []) {
      counts.set(stack, (counts.get(stack) ?? 0) + 1)
    }
  }
  return rank(counts, ids.length, limit)
}

export function remoteMix(ids: string[], insights: ProjectInsights): ShareRow<RemoteKind>[] {
  const counts = new Map<RemoteKind, number>()
  for (const id of ids) {
    const kind = insights[id]?.remote?.provider ?? 'none'
    counts.set(kind, (counts.get(kind) ?? 0) + 1)
  }
  return rank(counts, ids.length, REMOTE_KINDS.length)
}

export function projectNames(nodes: ProjectNode[]): Map<string, string> {
  const names = new Map<string, string>()
  const visit = (list: ProjectNode[]): void => {
    for (const node of list) {
      names.set(node.id, node.name)
      visit(node.children)
    }
  }
  visit(nodes)
  return names
}

export function busiestSlot(punchcard: number[]): { day: string, hour: number, commits: number } | null {
  const commits = Math.max(0, ...punchcard)
  if (commits === 0) {
    return null
  }
  const slot = punchcard.indexOf(commits)
  return { day: WEEKDAYS[Math.floor(slot / 24)] ?? '', hour: slot % 24, commits }
}

export function projectName(names: Map<string, string>, id: string): string {
  return names.get(id) ?? REMOVED_PROJECT
}

export function activitySeries(stats: ProjectStats, names: Map<string, string>): ChartSeries[] {
  if (!stats.topSeries.length) {
    return [{ key: 'all', label: 'All projects', color: 'var(--chart-accent)', values: stats.otherValues, area: true }]
  }
  return [
    ...stats.topSeries.map((item, index) => ({
      key: item.projectId,
      label: projectName(names, item.projectId),
      color: SERIES_COLORS[index] ?? 'var(--chart-other)',
      values: item.values,
      area: index === 0,
    })),
    { key: 'other', label: 'Other projects', color: 'var(--chart-other)', values: stats.otherValues, dashed: true },
  ]
}

export function healthSegments(counts: Record<ActivityStatus, number>): Segment[] {
  return ACTIVITY_STATUSES.map(status => ({
    key: status,
    label: STATUS_META[status].label,
    hint: STATUS_META[status].hint,
    value: counts[status],
    color: `var(--activity-${status})`,
    ink: `var(--activity-${status}-ink)`,
  }))
}

export function rankedProjects(projects: ProjectActivity[], names: Map<string, string>): RankedProjectRow[] {
  return mostActive(projects).map(item => ({
    key: item.projectId,
    label: projectName(names, item.projectId),
    value: item.commits,
    display: formatCount(item.commits),
    status: item.status,
  }))
}

export function stackShares(ids: string[], insights: ProjectInsights): StackShareRow[] {
  return stackMix(ids, insights).map(row => ({
    key: row.key,
    icon: STACK_META[row.key].icon,
    color: stackColor(row.key),
    label: STACK_META[row.key].label,
    value: row.count,
    display: `${row.share}%`,
    title: `${STACK_META[row.key].label}: ${counted(row.count, 'project', 'projects')}`,
  }))
}

export function remoteShares(ids: string[], insights: ProjectInsights): RemoteShareRow[] {
  return remoteMix(ids, insights).map(row => ({
    key: row.key,
    provider: row.key === 'none' ? null : row.key,
    label: REMOTE_LABELS[row.key],
    value: row.count,
    display: `${row.share}%`,
    title: `${REMOTE_LABELS[row.key]}: ${counted(row.count, 'project', 'projects')}`,
  }))
}
