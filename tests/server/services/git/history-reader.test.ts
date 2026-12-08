import { add, commit, init } from 'isomorphic-git'
import * as fs from 'node:fs'
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { createCachedHistoryReader, createHistoryReader } from '../../../../server/services/git/history-reader'
import type { HistoryReader, RepositoryHistory } from '../../../../server/types/stats'

const DAY_S = 24 * 60 * 60
const now = Date.parse('2026-12-07T12:00:00Z')
const seconds = (iso: string) => Date.parse(iso) / 1000

describe('createHistoryReader', () => {
  let base: string

  async function repository(name: string, commits: { message: string, at: number }[]): Promise<string> {
    const dir = join(base, name)
    await mkdir(dir)
    await init({ fs, dir, defaultBranch: 'main' })
    for (const [index, entry] of commits.entries()) {
      await writeFile(join(dir, 'file.txt'), String(index))
      await add({ fs, dir, filepath: 'file.txt' })
      await commit({ fs, dir, message: entry.message, author: { name: 'Dev', email: 'dev@example.com', timestamp: entry.at, timezoneOffset: 0 } })
    }
    return dir
  }

  beforeAll(async () => {
    base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-history-')))
  })

  afterAll(async () => {
    await rm(base, { recursive: true, force: true })
  })

  it('reads the recent commits newest first with their first message line', async () => {
    const dir = await repository('recent', [
      { message: 'init', at: seconds('2026-11-01T08:00:00Z') },
      { message: `feat: stats\n\nlong body ${'x'.repeat(200)}`, at: seconds('2026-12-06T08:00:00Z') },
      { message: 'x'.repeat(200), at: seconds('2026-12-07T08:00:00Z') },
    ])

    const history = await createHistoryReader(() => now).read(dir)

    expect(history?.headAt).toBe(Date.parse('2026-12-07T08:00:00Z'))
    expect(history?.commits.map(entry => entry.at)).toEqual([
      Date.parse('2026-12-07T08:00:00Z'),
      Date.parse('2026-12-06T08:00:00Z'),
      Date.parse('2026-11-01T08:00:00Z'),
    ])
    expect(history?.commits[0]?.message).toHaveLength(120)
    expect(history?.commits[1]?.message).toBe('feat: stats')
  })

  it('keeps the head date of a repository without recent commits', async () => {
    const old = seconds('2026-12-07T12:00:00Z') - 800 * DAY_S
    const dir = await repository('old', [{ message: 'ancient', at: old }])

    const history = await createHistoryReader(() => now).read(dir)

    expect(history).toEqual({ headAt: old * 1000, commits: [] })
  })

  it('returns an empty history for a repository without commits', async () => {
    const dir = await repository('empty', [])

    await expect(createHistoryReader(() => now).read(dir)).resolves.toEqual({ headAt: null, commits: [] })
  })

  it('returns null for a folder without git', async () => {
    const dir = join(base, 'plain')
    await mkdir(dir)

    await expect(createHistoryReader(() => now).read(dir)).resolves.toBeNull()
  })
})

describe('createCachedHistoryReader', () => {
  const history: RepositoryHistory = { headAt: 1, commits: [] }

  function setup() {
    let time = 0
    const read = vi.fn<HistoryReader['read']>(async path => (path === '/broken' ? Promise.reject(new Error('corrupt')) : history))
    const cached = createCachedHistoryReader({ read }, 1000, () => time)
    const advance = (ms: number) => {
      time += ms
    }
    return { read, cached, advance }
  }

  it('reuses a history until it expires', async () => {
    const { read, cached, advance } = setup()

    await cached.read('/a')
    advance(999)
    await expect(cached.read('/a')).resolves.toBe(history)
    expect(read).toHaveBeenCalledTimes(1)

    advance(1)
    await cached.read('/a')
    expect(read).toHaveBeenCalledTimes(2)
  })

  it('serves an expired history at once while one background read replaces it', async () => {
    const { read, cached, advance } = setup()
    const newer: RepositoryHistory = { headAt: 2, commits: [] }
    await cached.read('/a')
    advance(1000)
    let finish: (value: RepositoryHistory) => void = () => {}
    read.mockImplementationOnce(() => new Promise((resolve) => {
      finish = resolve
    }))

    await expect(cached.read('/a')).resolves.toBe(history)
    await expect(cached.read('/a')).resolves.toBe(history)
    expect(read).toHaveBeenCalledTimes(2)

    finish(newer)
    await vi.waitFor(async () => expect(await cached.read('/a')).toBe(newer))
    expect(read).toHaveBeenCalledTimes(2)
  })

  it('keeps a cleared history out when a background read finishes late', async () => {
    const { read, cached, advance } = setup()
    const stale: RepositoryHistory = { headAt: 0, commits: [] }
    await cached.read('/a')
    advance(1000)
    let finish: (value: RepositoryHistory) => void = () => {}
    read.mockImplementationOnce(() => new Promise((resolve) => {
      finish = resolve
    }))
    await cached.read('/a')

    cached.clear()
    await cached.read('/a')
    finish(stale)
    await new Promise(resolve => setTimeout(resolve, 0))

    await expect(cached.read('/a')).resolves.toBe(history)
  })

  it('reads again after a clear', async () => {
    const { read, cached } = setup()

    await cached.read('/a')
    cached.clear()
    await cached.read('/a')

    expect(read).toHaveBeenCalledTimes(2)
  })

  it('turns a failed read into null', async () => {
    const { cached } = setup()

    await expect(cached.read('/broken')).resolves.toBeNull()
  })
})
