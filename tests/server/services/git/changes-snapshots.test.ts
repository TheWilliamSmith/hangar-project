import { describe, expect, it, vi } from 'vitest'
import { createChangesSnapshots } from '../../../../server/services/git/changes-snapshots'
import type { ProjectChanges } from '../../../../shared/types/changes'

const dirty: ProjectChanges = {
  projectId: 'web',
  branch: 'main',
  upstream: 'origin/main',
  files: [{ path: 'src/app.ts', status: 'modified', staged: false }],
  fileCount: 1,
  unpushed: [],
  unpushedCount: 0,
  behind: 0,
}

function clock() {
  let at = Date.parse('2026-12-08T10:00:00.000Z')
  return {
    now: () => new Date(at),
    advance: (ms: number) => {
      at += ms
    },
  }
}

describe('ChangesSnapshots', () => {
  it('checks the repositories on the first read', async () => {
    const snapshots = createChangesSnapshots(clock().now)
    const load = vi.fn(async () => [dirty])

    const snapshot = await snapshots.read({ refresh: false }, load)

    expect(snapshot).toEqual({ changes: [dirty], checkedAt: '2026-12-08T10:00:00.000Z' })
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('serves the last snapshot until a refresh is asked', async () => {
    const time = clock()
    const snapshots = createChangesSnapshots(time.now)
    await snapshots.read({ refresh: false }, async () => [dirty])
    time.advance(60_000)
    const load = vi.fn(async () => [])

    const cached = await snapshots.read({ refresh: false }, load)
    const fresh = await snapshots.read({ refresh: true }, load)

    expect(cached).toEqual({ changes: [dirty], checkedAt: '2026-12-08T10:00:00.000Z' })
    expect(fresh).toEqual({ changes: [], checkedAt: '2026-12-08T10:01:00.000Z' })
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('stamps the snapshot with the time the check started', async () => {
    const time = clock()
    const snapshots = createChangesSnapshots(time.now)

    const snapshot = await snapshots.read({ refresh: true }, async () => {
      time.advance(5_000)
      return [dirty]
    })

    expect(snapshot.checkedAt).toBe('2026-12-08T10:00:00.000Z')
  })

  it('shares one check between concurrent reads', async () => {
    const snapshots = createChangesSnapshots(clock().now)
    let finish: (changes: ProjectChanges[]) => void = () => {}
    const load = vi.fn(() => new Promise<ProjectChanges[]>((resolve) => {
      finish = resolve
    }))

    const reads = [
      snapshots.read({ refresh: false }, load),
      snapshots.read({ refresh: true }, load),
      snapshots.read({ refresh: true }, load),
    ]
    finish([dirty])

    const results = await Promise.all(reads)
    expect(load).toHaveBeenCalledTimes(1)
    expect(new Set(results).size).toBe(1)
  })

  it('keeps the last snapshot when a check fails and retries on the next read', async () => {
    const snapshots = createChangesSnapshots(clock().now)
    await snapshots.read({ refresh: false }, async () => [dirty])

    await expect(snapshots.read({ refresh: true }, async () => {
      throw new Error('disk unavailable')
    })).rejects.toThrow('disk unavailable')

    expect((await snapshots.read({ refresh: false }, async () => [])).changes).toEqual([dirty])
    expect((await snapshots.read({ refresh: true }, async () => [])).changes).toEqual([])
  })
})
