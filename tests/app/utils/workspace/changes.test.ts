import { describe, expect, it } from 'vitest'
import { changesSummary, changesView, isStaleSnapshot, statusCounts } from '../../../../app/utils/workspace/changes'
import type { ProjectChanges } from '../../../../shared/types/changes'
import { node } from '../../fixtures'

function changes(projectId: string, fileCount: number, unpushedCount: number): ProjectChanges {
  return {
    projectId,
    branch: 'main',
    upstream: 'origin/main',
    files: [],
    fileCount,
    unpushed: [],
    unpushedCount,
    behind: 0,
  }
}

const tree = [
  node({ id: 'group', name: 'group', path: '/dev/group' }, [
    node({ id: 'web', name: 'web', path: '/dev/group/web', parentId: 'group' }),
    node({ id: 'secret', name: 'secret', path: '/dev/group/secret', parentId: 'group', hideChanges: true }),
  ]),
  node({ id: 'api', name: 'api', path: '/dev/api' }),
]

const list = [changes('web', 3, 0), changes('secret', 5, 1), changes('api', 0, 2), changes('gone', 1, 0)]

describe('changes utils', () => {
  it('joins changes with projects, sorted by name, without hidden projects by default', () => {
    const view = changesView(tree, list, false)

    expect(view.entries.map(entry => entry.project.id)).toEqual(['api', 'web'])
    expect(view.hiddenCount).toBe(1)
  })

  it('leaves out archived projects', () => {
    const archived = [node({ id: 'api', name: 'api', path: '/dev/api', archivedAt: '2026-12-08T09:00:00.000Z' })]

    expect(changesView(archived, list, true).entries).toEqual([])
  })

  it('includes hidden projects on demand', () => {
    expect(changesView(tree, list, true).entries.map(entry => entry.project.id)).toEqual(['api', 'secret', 'web'])
  })

  it('sums files and unpushed commits', () => {
    expect(changesSummary(changesView(tree, list, false).entries)).toEqual({ projects: 2, files: 3, unpushed: 2 })
  })

  it('counts files per status in canonical order', () => {
    expect(statusCounts([
      { path: 'b.ts', status: 'untracked', staged: false },
      { path: 'a.ts', status: 'modified', staged: true },
      { path: 'c.ts', status: 'modified', staged: false },
    ])).toEqual([{ status: 'modified', count: 2 }, { status: 'untracked', count: 1 }])
  })

  it('treats a snapshot older than 10 seconds as stale', () => {
    const snapshot = { changes: [], checkedAt: '2026-12-08T10:00:00.000Z' }

    expect(isStaleSnapshot(snapshot, new Date('2026-12-08T10:00:10.000Z'))).toBe(false)
    expect(isStaleSnapshot(snapshot, new Date('2026-12-08T10:00:10.001Z'))).toBe(true)
  })
})
