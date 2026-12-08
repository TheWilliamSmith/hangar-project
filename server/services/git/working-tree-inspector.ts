import { currentBranch, getConfig, log, resolveRef, statusMatrix, type PromiseFsClient, type ReadCommitResult } from 'isomorphic-git'
import { join } from 'node:path'
import type { ChangedFile, RepositoryChanges, UnpushedCommit } from '../../../shared/types/changes'
import type { WorkingTreeInspector } from '../../types/changes'
import { createReadOnlyFs } from '../filesystem/read-only-fs'
import { readRegularBytes, realSubdirectory } from '../filesystem/safe-files'
import { readIndexIdentities } from './git-index'

type StatusRow = [string, number, number, number]

const INDEX_MAX_BYTES = 64 * 1024 * 1024
const FILE_LIMIT = 200
const COMMIT_LIMIT = 20
const LOCAL_DEPTH = 200
const UPSTREAM_DEPTH = 400
const MESSAGE_MAX_LENGTH = 200
const DEFAULT_BASES = ['refs/remotes/origin/HEAD', 'refs/remotes/origin/main', 'refs/remotes/origin/master']

interface Repository {
  fs: PromiseFsClient
  dir: string
  cache: object
}

export function toChangedFile([path, head, workdir, stage]: StatusRow): ChangedFile | null {
  if (head === 1 && workdir === 1 && stage === 1) {
    return null
  }
  if (head === 0) {
    return stage === 0 ? { path, status: 'untracked', staged: false } : { path, status: 'added', staged: true }
  }
  if (stage === 0) {
    return { path, status: 'deleted', staged: true }
  }
  if (workdir === 0) {
    return { path, status: 'deleted', staged: false }
  }
  return { path, status: 'modified', staged: stage !== 1 }
}

function toUnpushed({ oid, commit }: ReadCommitResult): UnpushedCommit {
  return {
    oid: oid.slice(0, 7),
    message: (commit.message.split('\n')[0] ?? '').trim().slice(0, MESSAGE_MAX_LENGTH),
    date: new Date(commit.committer.timestamp * 1000).toISOString(),
  }
}

async function resolve(repository: Repository, ref: string): Promise<string | null> {
  return resolveRef({ fs: repository.fs, dir: repository.dir, ref }).catch(() => null)
}

async function history(repository: Repository, ref: string, depth: number): Promise<ReadCommitResult[]> {
  return log({ fs: repository.fs, dir: repository.dir, ref, depth, cache: repository.cache }).catch(() => [])
}

async function upstreamOf(repository: Repository, branch: string): Promise<string | null> {
  const { fs, dir } = repository
  const [remote, merge] = await Promise.all([
    getConfig({ fs, dir, path: `branch.${branch}.remote` }).catch(() => undefined),
    getConfig({ fs, dir, path: `branch.${branch}.merge` }).catch(() => undefined),
  ])
  if (typeof remote === 'string' && typeof merge === 'string' && merge.startsWith('refs/heads/')) {
    return `${remote}/${merge.slice('refs/heads/'.length)}`
  }
  return (await resolve(repository, `refs/remotes/origin/${branch}`)) ? `origin/${branch}` : null
}

async function firstResolved(repository: Repository, refs: string[]): Promise<string | null> {
  for (const ref of refs) {
    if (await resolve(repository, ref)) {
      return ref
    }
  }
  return null
}

async function compare(repository: Repository, local: string, base: string | null, withBehind: boolean) {
  if (!base) {
    return { unpushed: [], behind: 0 }
  }
  const [localCommits, baseCommits] = await Promise.all([
    history(repository, local, LOCAL_DEPTH),
    history(repository, base, UPSTREAM_DEPTH),
  ])
  const baseOids = new Set(baseCommits.map(commit => commit.oid))
  const localOids = new Set(localCommits.map(commit => commit.oid))
  return {
    unpushed: localCommits.filter(commit => !baseOids.has(commit.oid)),
    behind: withBehind ? baseCommits.slice(0, LOCAL_DEPTH).filter(commit => !localOids.has(commit.oid)).length : 0,
  }
}

function isCaseTwinCandidate(file: ChangedFile): boolean {
  return file.status === 'untracked' || (file.status === 'deleted' && !file.staged)
}

export function withoutCaseTwins(files: ChangedFile[]): ChangedFile[] {
  const untracked = new Set(files.filter(file => file.status === 'untracked').map(file => file.path.toLowerCase()))
  const deleted = new Set(files.filter(file => file.status === 'deleted' && !file.staged).map(file => file.path.toLowerCase()))
  return files.filter((file) => {
    const key = file.path.toLowerCase()
    return !(isCaseTwinCandidate(file) && untracked.has(key) && deleted.has(key))
  })
}

async function ignoresCase(path: string): Promise<boolean> {
  const value = await getConfig({ fs: createReadOnlyFs(path), dir: path, path: 'core.ignorecase' }).catch(() => undefined)
  return value === true || value === 'true'
}

async function files(repository: Repository): Promise<ChangedFile[]> {
  const rows = await statusMatrix({ fs: repository.fs, dir: repository.dir, cache: repository.cache, refresh: false })
  return rows.flatMap(row => toChangedFile(row as StatusRow) ?? [])
}

export function createWorkingTreeInspector(): WorkingTreeInspector {
  return {
    async inspect(path: string): Promise<RepositoryChanges | null> {
      const gitDirectory = await realSubdirectory(path, '.git')
      if (!gitDirectory) {
        return null
      }
      const index = await readRegularBytes(join(gitDirectory, 'index'), INDEX_MAX_BYTES)
      const identities = index ? readIndexIdentities(index) : new Map()
      const repository: Repository = { fs: createReadOnlyFs(path, { identities }), dir: path, cache: {} }
      const head = await resolve(repository, 'HEAD')
      const branch = await currentBranch({ fs: repository.fs, dir: path }).catch(() => undefined) ?? null
      const upstream = branch ? await upstreamOf(repository, branch) : null
      const base = upstream ? `refs/remotes/${upstream}` : await firstResolved(repository, DEFAULT_BASES)
      const [listed, caseInsensitive, comparison] = await Promise.all([
        files(repository),
        ignoresCase(path),
        head ? compare(repository, 'HEAD', base, upstream !== null) : Promise.resolve({ unpushed: [], behind: 0 }),
      ])
      const changed = caseInsensitive ? withoutCaseTwins(listed) : listed
      return {
        branch,
        upstream,
        files: changed.slice(0, FILE_LIMIT),
        fileCount: changed.length,
        unpushed: comparison.unpushed.slice(0, COMMIT_LIMIT).map(toUnpushed),
        unpushedCount: comparison.unpushed.length,
        behind: comparison.behind,
      }
    },
  }
}
