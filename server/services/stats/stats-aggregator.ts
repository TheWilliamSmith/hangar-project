import type {
  ActivityEvent,
  ActivityPoint,
  ActivityStatus,
  ProjectActivity,
  ProjectStats,
  StatsBucket,
  StatsRange,
} from '../../../shared/types/stats'
import type { RepositoryHistory } from '../../types/stats'

const DAY_MS = 24 * 60 * 60 * 1000
const MINUTE_MS = 60 * 1000
const DAYS_PER_WEEK = 7
const HOURS_PER_DAY = 24
const EPOCH_TO_MONDAY = 3
const TOP_SERIES = 3
const RECENT_LIMIT = 8

const RANGE_UNITS: Record<StatsRange, { bucket: StatsBucket, count: number }> = {
  '7d': { bucket: 'day', count: 7 },
  '30d': { bucket: 'day', count: 30 },
  '90d': { bucket: 'day', count: 90 },
  '12m': { bucket: 'week', count: 52 },
}

const STATUS_LIMITS: [ActivityStatus, number][] = [
  ['active', 14],
  ['recent', 60],
  ['dormant', 180],
]

export interface StatsProject {
  id: string
  lastOpenedAt: Date | null
  container: boolean
  history: RepositoryHistory | null
}

export interface StatsInput {
  projects: StatsProject[]
  range: StatsRange
  now: Date
  timezoneOffset: number
}

function zeros(count: number): number[] {
  return Array.from({ length: count }, () => 0)
}

function localTime(at: number, timezoneOffset: number): Date {
  return new Date(at - timezoneOffset * MINUTE_MS)
}

function localDay(at: number, timezoneOffset: number): number {
  return Math.floor(localTime(at, timezoneOffset).getTime() / DAY_MS)
}

function bucketKey(day: number, bucket: StatsBucket): number {
  return bucket === 'day' ? day : Math.floor((day + EPOCH_TO_MONDAY) / DAYS_PER_WEEK)
}

function bucketStart(key: number, bucket: StatsBucket): string {
  const day = bucket === 'day' ? key : key * DAYS_PER_WEEK - EPOCH_TO_MONDAY
  return new Date(day * DAY_MS).toISOString().slice(0, 10)
}

function punchcardSlot(at: number, timezoneOffset: number): number {
  const local = localTime(at, timezoneOffset)
  const weekday = (local.getUTCDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK
  return weekday * HOURS_PER_DAY + local.getUTCHours()
}

function latest(values: (number | null | undefined)[]): number | null {
  const known = values.filter((value): value is number => typeof value === 'number')
  return known.length ? Math.max(...known) : null
}

function toIso(value: number | null): string | null {
  return value === null ? null : new Date(value).toISOString()
}

export function activityStatus(lastActivity: number | null, now: number): ActivityStatus {
  if (lastActivity === null) {
    return 'dead'
  }
  const age = (now - lastActivity) / DAY_MS
  return STATUS_LIMITS.find(([, days]) => age <= days)?.[0] ?? 'dead'
}

function recentEvents(projects: StatsProject[]): ActivityEvent[] {
  return projects
    .flatMap((project): (ActivityEvent & { time: number })[] => [
      ...(project.history?.commits ?? []).slice(0, RECENT_LIMIT).map(commit => ({
        kind: 'commit' as const,
        projectId: project.id,
        at: new Date(commit.at).toISOString(),
        message: commit.message,
        time: commit.at,
      })),
      ...(project.lastOpenedAt
        ? [{ kind: 'open' as const, projectId: project.id, at: project.lastOpenedAt.toISOString(), message: null, time: project.lastOpenedAt.getTime() }]
        : []),
    ])
    .sort((a, b) => b.time - a.time)
    .slice(0, RECENT_LIMIT)
    .map(({ time: _time, ...event }) => event)
}

export function buildStats({ projects, range, now, timezoneOffset }: StatsInput): ProjectStats {
  const { bucket, count } = RANGE_UNITS[range]
  const first = bucketKey(localDay(now.getTime(), timezoneOffset), bucket) - count + 1
  const indexOf = (at: number): number => bucketKey(localDay(at, timezoneOffset), bucket) - first
  const inRange = (index: number): boolean => index >= 0 && index < count
  const inPrevious = (index: number): boolean => index >= -count && index < 0

  const included = projects.filter(project => !project.container || project.history !== null)
  const timeline = zeros(count)
  const committers = Array.from({ length: count }, () => new Set<string>())
  const punchcard = zeros(DAYS_PER_WEEK * HOURS_PER_DAY)

  const measured = included.map((project) => {
    const values = zeros(count)
    let previous = 0
    for (const commit of project.history?.commits ?? []) {
      const index = indexOf(commit.at)
      if (inRange(index)) {
        values[index] = (values[index] ?? 0) + 1
        timeline[index] = (timeline[index] ?? 0) + 1
        committers[index]?.add(project.id)
        const slot = punchcardSlot(commit.at, timezoneOffset)
        punchcard[slot] = (punchcard[slot] ?? 0) + 1
      }
      else if (inPrevious(index)) {
        previous += 1
      }
    }
    const lastCommit = latest([project.history?.headAt, project.history?.commits[0]?.at])
    const lastOpened = project.lastOpenedAt?.getTime() ?? null
    const lastActivity = latest([lastCommit, lastOpened])
    const activity: ProjectActivity = {
      projectId: project.id,
      commits: values.reduce((sum, value) => sum + value, 0),
      previousCommits: previous,
      tracked: project.history !== null,
      lastCommitAt: toIso(lastCommit),
      lastActivityAt: toIso(lastActivity),
      status: activityStatus(lastActivity, now.getTime()),
    }
    return { activity, values, openedInRange: lastOpened !== null && inRange(indexOf(lastOpened)) }
  })

  const top = measured
    .filter(entry => entry.activity.commits > 0)
    .sort((a, b) => b.activity.commits - a.activity.commits)
    .slice(0, TOP_SERIES)

  const points: ActivityPoint[] = timeline.map((commits, index) => ({
    start: bucketStart(first + index, bucket),
    commits,
    activeProjects: committers[index]?.size ?? 0,
  }))

  return {
    range,
    bucket,
    generatedAt: now.toISOString(),
    timeline: points,
    totals: {
      commits: measured.reduce((sum, entry) => sum + entry.activity.commits, 0),
      previousCommits: measured.reduce((sum, entry) => sum + entry.activity.previousCommits, 0),
      committedProjects: measured.filter(entry => entry.activity.commits > 0).length,
      previousCommittedProjects: measured.filter(entry => entry.activity.previousCommits > 0).length,
      opened: measured.filter(entry => entry.openedInRange).length,
      tracked: measured.filter(entry => entry.activity.tracked).length,
      projects: measured.length,
    },
    projects: measured.map(entry => entry.activity),
    topSeries: top.map(entry => ({ projectId: entry.activity.projectId, values: entry.values })),
    otherValues: timeline.map((total, index) => total - top.reduce((sum, entry) => sum + (entry.values[index] ?? 0), 0)),
    punchcard,
    recent: recentEvents(included),
  }
}
