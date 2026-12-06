import { lstat, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { GitInspector } from '../types/insight'

const HEAD_MAX_BYTES = 512
const BRANCH_MAX_LENGTH = 120
const SYMBOLIC_REF = /^ref: refs\/heads\/(\S+)$/
const COMMIT = /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/

async function readHead(path: string): Promise<string | null> {
  const gitDirectory = join(path, '.git')
  const head = join(gitDirectory, 'HEAD')
  try {
    const [directory, file] = await Promise.all([lstat(gitDirectory), lstat(head)])
    if (!directory.isDirectory() || !file.isFile() || file.size > HEAD_MAX_BYTES) {
      return null
    }
    return (await readFile(head, 'utf8')).trim()
  }
  catch {
    return null
  }
}

export function createGitInspector(): GitInspector {
  return {
    async branch(path: string): Promise<string | null> {
      const head = await readHead(path)
      if (!head) {
        return null
      }
      const branch = SYMBOLIC_REF.exec(head)?.[1]
      if (branch) {
        return branch.length <= BRANCH_MAX_LENGTH ? branch : null
      }
      return COMMIT.test(head) ? head.slice(0, 7) : null
    },
  }
}
