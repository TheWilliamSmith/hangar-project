import { log, type ReadCommitResult } from 'isomorphic-git'
import type { CachedHistoryReader, CommitStamp, HistoryReader, RepositoryHistory } from '../../types/stats'
import { createReadOnlyFs } from '../filesystem/read-only-fs'
import { realSubdirectory } from '../filesystem/safe-files'

const DAY_MS = 24 * 60 * 60 * 1000
const HISTORY_DAYS = 740
const MAX_COMMITS = 3000
const MESSAGE_MAX_LENGTH = 120

function toStamp({ commit }: ReadCommitResult): CommitStamp {
  return {
    at: commit.author.timestamp * 1000,
    message: (commit.message.split('\n')[0] ?? '').trim().slice(0, MESSAGE_MAX_LENGTH),
  }
}

export function createHistoryReader(now: () => number = Date.now): HistoryReader {
  return {
    async read(path: string): Promise<RepositoryHistory | null> {
      if (!(await realSubdirectory(path, '.git'))) {
        return null
      }
      const repository = { fs: createReadOnlyFs(path), dir: path, cache: {} }
      const since = new Date(now() - HISTORY_DAYS * DAY_MS)
      const recent = await log({ ...repository, depth: MAX_COMMITS, since }).catch(() => [])
      const head = recent[0] ?? (await log({ ...repository, depth: 1 }).catch(() => []))[0]
      return {
        headAt: head ? head.commit.committer.timestamp * 1000 : null,
        commits: recent.map(toStamp),
      }
    },
  }
}

interface CachedHistory {
  at: number
  history: Promise<RepositoryHistory | null>
  revalidating: boolean
}

export function createCachedHistoryReader(reader: HistoryReader, ttlMs: number, now: () => number = Date.now): CachedHistoryReader {
  const entries = new Map<string, CachedHistory>()

  function load(path: string): Promise<RepositoryHistory | null> {
    const history = reader.read(path).catch(() => null)
    entries.set(path, { at: now(), history, revalidating: false })
    return history
  }

  function revalidate(path: string, entry: CachedHistory): void {
    entry.revalidating = true
    const at = now()
    void reader.read(path).catch(() => null).then((history) => {
      if (entries.get(path) !== entry) {
        return
      }
      entries.set(path, { at, history: Promise.resolve(history), revalidating: false })
    })
  }

  return {
    read(path: string) {
      const cached = entries.get(path)
      if (!cached) {
        return load(path)
      }
      if (now() - cached.at >= ttlMs && !cached.revalidating) {
        revalidate(path, cached)
      }
      return cached.history
    },
    clear() {
      entries.clear()
    },
  }
}
