import { lstat, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { RemoteRepository } from '../../shared/types/insight'
import type { GitInspector } from '../types/insight'
import { remoteUrlFromConfig, toRemoteRepository } from './git-remote'

const HEAD_MAX_BYTES = 512
const CONFIG_MAX_BYTES = 64 * 1024
const BRANCH_MAX_LENGTH = 120
const SYMBOLIC_REF = /^ref: refs\/heads\/(\S+)$/
const COMMIT = /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/

async function readGitFile(path: string, name: string, maxBytes: number): Promise<string | null> {
  const gitDirectory = join(path, '.git')
  const file = join(gitDirectory, name)
  try {
    const [directory, entry] = await Promise.all([lstat(gitDirectory), lstat(file)])
    if (!directory.isDirectory() || !entry.isFile() || entry.size > maxBytes) {
      return null
    }
    return (await readFile(file, 'utf8')).trim()
  }
  catch {
    return null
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
  }
}
