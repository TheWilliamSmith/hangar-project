import { readdir } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import type { GitActivity, GitDetails } from '../../../shared/types/details'
import type { RemoteRepository } from '../../../shared/types/insight'
import { hasAsciiControl } from '../../lib/text'
import type { GitInspector } from '../../types/insight'
import { readFileTail, readRegularFile, realSubdirectory } from '../filesystem/safe-files'
import { remoteUrlFromConfig, toRemoteRepository } from './git-remote'

const HEAD_MAX_BYTES = 512
const CONFIG_MAX_BYTES = 64 * 1024
const PACKED_REFS_MAX_BYTES = 256 * 1024
const REFLOG_TAIL_BYTES = 8 * 1024
const BRANCH_MAX_LENGTH = 120
const BRANCH_LIMIT = 50
const MESSAGE_MAX_LENGTH = 200
const SYMBOLIC_REF = /^ref: refs\/heads\/(\S+)$/
const COMMIT = /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/
const PACKED_BRANCH = /^[0-9a-f]{40,64} refs\/heads\/(\S+)$/
const REFLOG_ENTRY = /^[0-9a-f]{40,64} [0-9a-f]{40,64} [^\t]*> (\d{1,12}) [+-]\d{4}\t(.*)$/
const BRANCH_NAME = /^[^\s~^:?*[\\]+$/

function isBranchName(name: string): boolean {
  return name.length <= BRANCH_MAX_LENGTH && BRANCH_NAME.test(name) && !hasAsciiControl(name)
}

async function gitDirectory(path: string): Promise<string | null> {
  return realSubdirectory(path, '.git')
}

async function readGitFile(path: string, name: string, maxBytes: number): Promise<string | null> {
  const directory = await gitDirectory(path)
  const content = directory ? await readRegularFile(join(directory, name), maxBytes) : null
  return content?.trim() ?? null
}

async function looseBranches(directory: string): Promise<string[]> {
  const heads = await realSubdirectory(directory, 'refs', 'heads')
  if (!heads) {
    return []
  }
  const entries = await readdir(heads, { recursive: true, withFileTypes: true }).catch(() => [])
  return entries
    .filter(entry => entry.isFile())
    .map(entry => relative(heads, join(entry.parentPath, entry.name)).split(sep).join('/'))
}

async function packedBranches(directory: string): Promise<string[]> {
  const content = await readRegularFile(join(directory, 'packed-refs'), PACKED_REFS_MAX_BYTES)
  return (content ?? '').split(/\r?\n/).flatMap(line => PACKED_BRANCH.exec(line.trim())?.[1] ?? [])
}

async function lastActivity(directory: string): Promise<GitActivity | null> {
  const logs = await realSubdirectory(directory, 'logs')
  const tail = logs ? await readFileTail(join(logs, 'HEAD'), REFLOG_TAIL_BYTES) : null
  const line = tail?.trimEnd().split('\n').pop() ?? ''
  const entry = REFLOG_ENTRY.exec(line)
  if (!entry?.[1] || entry[2] === undefined) {
    return null
  }
  return {
    message: entry[2].trim().slice(0, MESSAGE_MAX_LENGTH),
    date: new Date(Number(entry[1]) * 1000).toISOString(),
  }
}

export function createGitInspector(): GitInspector {
  return {
    async branch(path: string): Promise<string | null> {
      const head = await readGitFile(path, 'HEAD', HEAD_MAX_BYTES)
      if (!head) {
        return null
      }
      const branch = SYMBOLIC_REF.exec(head)?.[1]
      if (branch) {
        return branch.length <= BRANCH_MAX_LENGTH ? branch : null
      }
      return COMMIT.test(head) ? head.slice(0, 7) : null
    },

    async remote(path: string): Promise<RemoteRepository | null> {
      const config = await readGitFile(path, 'config', CONFIG_MAX_BYTES)
      const url = config ? remoteUrlFromConfig(config) : null
      return url ? toRemoteRepository(url) : null
    },

    async details(path: string): Promise<GitDetails | null> {
      const directory = await gitDirectory(path)
      if (!directory) {
        return null
      }
      const [loose, packed, activity] = await Promise.all([looseBranches(directory), packedBranches(directory), lastActivity(directory)])
      const branches = [...new Set([...loose, ...packed])].filter(isBranchName).sort((a, b) => a.localeCompare(b))
      return { branches: branches.slice(0, BRANCH_LIMIT), branchCount: branches.length, lastActivity: activity }
    },
  }
}
