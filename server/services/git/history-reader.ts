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

export function createCachedHistoryReader(reader: HistoryReader, ttlMs: number, now: () => number = Date.now): CachedHistoryReader {
  const entries = new Map<string, { at: number, history: Promise<RepositoryHistory | null> }>()

  return {
    read(path: string) {
      const cached = entries.get(path)
      if (cached && now() - cached.at < ttlMs) {
        return cached.history
      }
      const history = reader.read(path).catch(() => null)
      entries.set(path, { at: now(), history })
      return history
    },
    clear() {
      entries.clear()
    },
  }
}
