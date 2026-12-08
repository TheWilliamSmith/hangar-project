import { describe, expect, it } from 'vitest'
import { activityCounts, activitySeries, bucketLabel, busiestSlot, forgotten, healthSegments, mostActive, percentDelta, projectName, projectNames, rankedProjects, remoteMix, remoteShares, share, stackMix, stackShares } from '../../../../app/utils/workspace/stats'
import type { ProjectInsight } from '../../../../shared/types/insight'
import { activity, node, statsReport } from '../../fixtures'

function insight(overrides: Partial<ProjectInsight> = {}): ProjectInsight {
  return { stacks: [], branch: null, remote: null, ...overrides }
}

describe('percentDelta', () => {
  it('compares with the previous period', () => {
    expect(percentDelta(150, 100)).toBe(50)
    expect(percentDelta(2, 3)).toBe(-33.3)
    expect(percentDelta(5, 0)).toBeNull()
  })
})

describe('share', () => {
  it('rounds a percentage and guards an empty total', () => {
    expect(share(1, 3)).toBe(33)
    expect(share(1, 0)).toBe(0)
  })
})

describe('bucketLabel', () => {
  it('names a day or a week', () => {
    expect(bucketLabel('2026-12-07', 'day')).toBe('Dec 7')
    expect(bucketLabel('2026-11-30', 'week')).toBe('Week of Nov 30')
  })
})

describe('activityCounts', () => {
  it('counts the projects per status', () => {
    expect(activityCounts([activity('a'), activity('b', { status: 'dead' }), activity('c', { status: 'dead' })])).toEqual({
      active: 1,
      recent: 0,
      dormant: 0,
      dead: 2,
    })
  })
})

describe('mostActive', () => {
  it('ranks the projects with commits', () => {
    const ranked = mostActive([activity('a', { commits: 2 }), activity('b'), activity('c', { commits: 9 }), activity('d', { commits: 4 })], 2)

    expect(ranked.map(entry => entry.projectId)).toEqual(['c', 'd'])
  })
})

describe('forgotten', () => {
  it('lists dormant and dead projects, the oldest first', () => {
    const list = forgotten([
      activity('fresh'),
      activity('dormant', { status: 'dormant', lastActivityAt: '2026-08-01T00:00:00.000Z' }),
      activity('dead', { status: 'dead', lastActivityAt: '2025-01-01T00:00:00.000Z' }),
      activity('never', { status: 'dead' }),
    ])

    expect(list.map(entry => entry.projectId)).toEqual(['never', 'dead', 'dormant'])
  })
})

describe('stackMix', () => {
  it('ranks the stacks by number of projects', () => {
    const insights = {
      a: insight({ stacks: ['vue', 'typescript'] }),
      b: insight({ stacks: ['typescript'] }),
      c: insight({ stacks: ['python'] }),
    }

    expect(stackMix(['a', 'b', 'c', 'unknown'], insights, 2)).toEqual([
      { key: 'typescript', count: 2, share: 50 },
      { key: 'vue', count: 1, share: 25 },
    ])
  })
})

describe('remoteMix', () => {
  it('ranks the git hosts and counts projects without a remote', () => {
    const insights = {
      a: insight({ remote: { provider: 'github', url: 'https://github.com/a/a' } }),
      b: insight({ remote: { provider: 'github', url: 'https://github.com/a/b' } }),
      c: insight({ remote: { provider: 'gitlab', url: 'https://gitlab.com/a/c' } }),
    }

    expect(remoteMix(['a', 'b', 'c', 'd'], insights)).toEqual([
      { key: 'github', count: 2, share: 50 },
      { key: 'gitlab', count: 1, share: 25 },
      { key: 'none', count: 1, share: 25 },
    ])
  })
})

describe('projectNames', () => {
  it('maps every project of the tree to its name', () => {
    const names = projectNames([node({ id: 'g', name: 'group' }, [node({ id: 'c', name: 'child' })])])

    expect([...names]).toEqual([['g', 'group'], ['c', 'child']])
  })
})

describe('busiestSlot', () => {
  it('finds the busiest day and hour', () => {
    const punchcard = Array.from({ length: 168 }, () => 0)
    punchcard[2 * 24 + 14] = 5
    punchcard[3] = 2

    expect(busiestSlot(punchcard)).toEqual({ day: 'Wed', hour: 14, commits: 5 })
    expect(busiestSlot(Array.from({ length: 168 }, () => 0))).toBeNull()
  })
})

const names = new Map([['api', 'API'], ['web', 'Web']])

describe('projectName', () => {
  it('falls back for a project that no longer exists', () => {
    expect(projectName(names, 'api')).toBe('API')
    expect(projectName(names, 'gone')).toBe('Removed project')
  })
})

describe('activitySeries', () => {
  it('draws a single accent area when no project stands out', () => {
    expect(activitySeries(statsReport({ otherValues: [1, 2] }), names)).toEqual([
      { key: 'all', label: 'All projects', color: 'var(--chart-accent)', values: [1, 2], area: true },
    ])
  })

  it('draws the top projects then the other projects dashed', () => {
    const series = activitySeries(statsReport({ topSeries: [{ projectId: 'api', values: [3, 1] }, { projectId: 'gone', values: [0, 2] }] }), names)

    expect(series.map(item => [item.label, item.color, item.area ?? false, item.dashed ?? false])).toEqual([
      ['API', 'var(--chart-1)', true, false],
      ['Removed project', 'var(--chart-2)', false, false],
      ['Other projects', 'var(--chart-other)', false, true],
    ])
  })
})

describe('healthSegments', () => {
  it('colors one segment per activity status', () => {
    const segments = healthSegments({ active: 2, recent: 1, dormant: 0, dead: 4 })

    expect(segments.map(segment => [segment.key, segment.value])).toEqual([['active', 2], ['recent', 1], ['dormant', 0], ['dead', 4]])
    expect(segments[3]).toMatchObject({ label: 'Dead', color: 'var(--activity-dead)', ink: 'var(--activity-dead-ink)' })
  })
})

describe('rankedProjects', () => {
  it('names and formats the most active projects', () => {
    const rows = rankedProjects([activity('web', { commits: 12_500, status: 'recent' }), activity('api', { commits: 3 })], names)

    expect(rows).toEqual([
      { key: 'web', label: 'Web', value: 12_500, display: '12.5K', status: 'recent' },
      { key: 'api', label: 'API', value: 3, display: '3', status: 'active' },
    ])
  })
})

describe('stackShares and remoteShares', () => {
  it('turns the mixes into labelled rows', () => {
    const insights = { api: insight({ stacks: ['nuxt'], remote: { provider: 'github', url: 'https://github.com/me/api' } }), web: insight() }

    expect(stackShares(['api', 'web'], insights)[0]).toMatchObject({ key: 'nuxt', label: 'Nuxt', value: 1, display: '50%', title: 'Nuxt: 1 project' })
    expect(remoteShares(['api', 'web'], insights).map(row => [row.label, row.provider, row.title])).toEqual([
      ['GitHub', 'github', 'GitHub: 1 project'],
      ['No remote', null, 'No remote: 1 project'],
    ])
  })
})
