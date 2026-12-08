import { realpath, stat } from 'node:fs/promises'
import { isAbsolute, sep } from 'node:path'
import { expandHome, homeOf } from '../../../shared/utils/home'
import { DomainError } from '../../errors/domain-error'
import type { PathValidator } from '../../types/project'

function invalid(message: string): DomainError {
  return new DomainError('invalid_path', message)
}

export function isInside(path: string, parent: string): boolean {
  return path.startsWith(parent.endsWith(sep) ? parent : parent + sep)
}

async function canonical(path: string): Promise<string | null> {
  try {
    return await realpath(path)
  }
  catch {
    return null
  }
}

export function createPathValidator(projectsRoot: string, home: string | null = homeOf(projectsRoot)): PathValidator {
  return {
    async resolve(input: string): Promise<string> {
      const path = expandHome(input, home)
      if (path === null) {
        throw invalid('Hangar cannot tell which folder ~ stands for: use the full path')
      }
      if (!isAbsolute(path)) {
        throw invalid('Path must be absolute or start with ~/')
      }
      if (path.split(sep).includes('..')) {
        throw invalid('Path must not contain ".." segments')
      }
      const root = projectsRoot ? await canonical(projectsRoot) : null
      if (!root) {
        throw invalid('Projects root is not available')
      }
      const resolved = await canonical(path)
      if (!resolved) {
        throw invalid('Path does not exist')
      }
      if (!isInside(resolved, root)) {
        throw invalid('Path must be inside the projects root')
      }
      if (!(await stat(resolved)).isDirectory()) {
        throw invalid('Path must be a directory')
      }
      return resolved
    },
  }
}
