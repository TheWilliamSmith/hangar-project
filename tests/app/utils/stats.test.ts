import { describe, expect, it } from 'vitest'
import type { ProjectInsight } from '../../../shared/types/insight'
import type { ProjectActivity } from '../../../shared/types/stats'
import {
  activityCounts,
  bucketLabel,
  busiestSlot,
  forgotten,
  formatCount,
  mostActive,
  percentDelta,
  projectNames,
  remoteMix,
  share,
  stackMix,
} from '../../../app/utils/stats'
import { node } from '../fixtures'

function activity(projectId: string, overrides: Partial<ProjectActivity> = {}): ProjectActivity {
  return {
    projectId,
    commits: 0,
    previousCommits: 0,
    tracked: true,
    lastCommitAt: null,
    lastActivityAt: null,
    status: 'active',
    ...overrides,
  }
}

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

describe('formatCount', () => {
  it('groups thousands and compacts big numbers', () => {
    expect(formatCount(1234)).toBe('1,234')
    expect(formatCount(12_345)).toBe('12.3K')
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
