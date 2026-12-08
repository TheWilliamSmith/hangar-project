import { describe, expect, it } from 'vitest'
import { activityStatus, buildStats, type StatsProject } from '../../../../server/services/stats/stats-aggregator'
import type { CommitStamp } from '../../../../server/types/stats'

const DAY_MS = 24 * 60 * 60 * 1000
const now = new Date('2026-12-07T12:00:00.000Z')

function stamp(iso: string, message = 'work'): CommitStamp {
  return { at: Date.parse(iso), message }
}

function project(id: string, commits: CommitStamp[], extra: Partial<StatsProject> = {}): StatsProject {
  const sorted = [...commits].sort((a, b) => b.at - a.at)
  return { id, lastOpenedAt: null, container: false, history: { headAt: sorted[0]?.at ?? null, commits: sorted }, ...extra }
}

function stats(projects: StatsProject[], range: '7d' | '30d' | '90d' | '12m' = '7d', timezoneOffset = 0) {
  return buildStats({ projects, range, now, timezoneOffset })
}

describe('activityStatus', () => {
  const ago = (days: number) => now.getTime() - days * DAY_MS

  it.each([
    [0, 'active'],
    [14, 'active'],
    [15, 'recent'],
    [60, 'recent'],
    [61, 'dormant'],
    [180, 'dormant'],
    [181, 'dead'],
  ])('classifies an activity %i days ago', (days, expected) => {
    expect(activityStatus(ago(days), now.getTime())).toBe(expected)
  })

  it('treats a project without activity as dead', () => {
    expect(activityStatus(null, now.getTime())).toBe('dead')
  })
})

describe('buildStats', () => {
  it('buckets commits per day over the range and counts the previous period', () => {
    const result = stats([
      project('a', [stamp('2026-12-07T09:00:00Z'), stamp('2026-12-07T10:00:00Z'), stamp('2026-12-01T08:00:00Z'), stamp('2026-11-30T08:00:00Z')]),
      project('b', [stamp('2026-12-05T08:00:00Z'), stamp('2026-11-24T08:00:00Z'), stamp('2026-11-23T08:00:00Z')]),
    ])

    expect(result).toMatchObject({ range: '7d', bucket: 'day', generatedAt: now.toISOString() })
    expect(result.timeline.map(point => point.start)).toEqual([
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
      '2026-12-07',
    ])
    expect(result.timeline.map(point => point.commits)).toEqual([1, 0, 0, 0, 1, 0, 2])
    expect(result.timeline.map(point => point.activeProjects)).toEqual([1, 0, 0, 0, 1, 0, 1])
    expect(result.totals).toMatchObject({ commits: 4, previousCommits: 2, committedProjects: 2, previousCommittedProjects: 2 })
    expect(result.projects).toEqual([
      expect.objectContaining({ projectId: 'a', commits: 3, previousCommits: 1, status: 'active' }),
      expect.objectContaining({ projectId: 'b', commits: 1, previousCommits: 1, status: 'active' }),
    ])
  })

  it('uses Monday weeks over twelve months', () => {
    const result = stats([project('a', [stamp('2026-12-06T08:00:00Z'), stamp('2026-12-07T08:00:00Z')])], '12m')

    expect(result.bucket).toBe('week')
    expect(result.timeline).toHaveLength(52)
    expect(result.timeline.at(-1)).toEqual({ start: '2026-12-07', commits: 1, activeProjects: 1 })
    expect(result.timeline.at(-2)).toEqual({ start: '2026-11-30', commits: 1, activeProjects: 1 })
    expect(result.timeline.every(point => new Date(point.start).getUTCDay() === 1)).toBe(true)
  })

  it('places commits in the local day and hour of the browser', () => {
    const result = stats([project('a', [stamp('2026-12-07T01:00:00Z')])], '7d', 120)

    expect(result.timeline.at(-2)?.commits).toBe(1)
    expect(result.timeline.at(-1)?.commits).toBe(0)
    expect(result.punchcard).toHaveLength(168)
    expect(result.punchcard[6 * 24 + 23]).toBe(1)
  })

  it('fills the punchcard from Monday', () => {
    const result = stats([project('a', [stamp('2026-12-07T09:00:00Z'), stamp('2026-12-07T09:30:00Z'), stamp('2026-12-02T14:00:00Z')])])

    expect(result.punchcard[9]).toBe(2)
    expect(result.punchcard[2 * 24 + 14]).toBe(1)
    expect(result.punchcard.reduce((sum, value) => sum + value, 0)).toBe(3)
  })

  it('keeps the three busiest projects as series and sums the rest', () => {
    const day = '2026-12-07T08:00:00Z'
    const result = stats([
      project('one', [stamp(day)]),
      project('four', Array.from({ length: 4 }, () => stamp(day))),
      project('two', [stamp(day), stamp(day)]),
      project('three', [stamp(day), stamp(day), stamp(day)]),
      project('idle', []),
    ])

    expect(result.topSeries.map(series => series.projectId)).toEqual(['four', 'three', 'two'])
    expect(result.topSeries[0]?.values.at(-1)).toBe(4)
    expect(result.otherValues.at(-1)).toBe(1)
    expect(result.otherValues.slice(0, -1).every(value => value === 0)).toBe(true)
  })

  it('counts an opening as activity and as an opening in the range', () => {
    const result = stats([
      project('opened', [stamp('2026-01-01T08:00:00Z')], { lastOpenedAt: new Date('2026-12-06T08:00:00Z') }),
      project('old', [], { lastOpenedAt: new Date('2026-08-01T08:00:00Z'), history: null }),
    ])

    expect(result.projects).toEqual([
      expect.objectContaining({ projectId: 'opened', status: 'active', lastCommitAt: '2026-01-01T08:00:00.000Z', lastActivityAt: '2026-12-06T08:00:00.000Z' }),
      expect.objectContaining({ projectId: 'old', status: 'dormant', tracked: false, lastCommitAt: null }),
    ])
    expect(result.totals).toMatchObject({ opened: 1, tracked: 1, projects: 2 })
  })

  it('uses the head commit when no commit is recent enough', () => {
    const result = stats([project('legacy', [], { history: { headAt: Date.parse('2024-01-01T00:00:00Z'), commits: [] } })])

    expect(result.projects[0]).toMatchObject({ lastCommitAt: '2024-01-01T00:00:00.000Z', status: 'dead', tracked: true })
  })

  it('leaves out groups without a repository of their own', () => {
    const result = stats([
      project('group', [], { container: true, history: null }),
      project('monorepo', [stamp('2026-12-07T08:00:00Z')], { container: true }),
    ])

    expect(result.projects.map(entry => entry.projectId)).toEqual(['monorepo'])
    expect(result.totals.projects).toBe(1)
  })

  it('lists the latest commits and openings', () => {
    const commits = Array.from({ length: 10 }, (_, index) => stamp(`2026-12-0${index % 7 + 1}T0${index % 10}:00:00Z`, `commit ${index}`))
    const result = stats([
      project('a', commits),
      project('b', [], { lastOpenedAt: new Date('2026-12-07T11:00:00Z') }),
    ])

    expect(result.recent).toHaveLength(8)
    expect(result.recent[0]).toEqual({ kind: 'open', projectId: 'b', at: '2026-12-07T11:00:00.000Z', message: null })
    expect(result.recent[1]).toMatchObject({ kind: 'commit', projectId: 'a' })
    const times = result.recent.map(event => Date.parse(event.at))
    expect(times).toEqual([...times].sort((x, y) => y - x))
  })
})
