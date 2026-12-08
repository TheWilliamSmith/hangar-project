import { lstat } from 'node:fs/promises'
import type { FolderState } from '../../../shared/types/health'
import { mapWithLimit } from '../../lib/concurrency'
import type { FolderChecker } from '../../types/health'
import type { PathValidator, ProjectRepository } from '../../types/project'

const CONCURRENCY = 8

async function exists(path: string): Promise<boolean> {
  try {
    await lstat(path)
    return true
  }
  catch {
    return false
  }
}

export function createFolderChecker(repository: Pick<ProjectRepository, 'findAll'>, paths: PathValidator): FolderChecker {
  async function stateOf(path: string): Promise<FolderState> {
    try {
      await paths.resolve(path)
      return 'available'
    }
    catch {
      return (await exists(path)) ? 'invalid' : 'missing'
    }
  }

  return {
    async check() {
      const projects = await repository.findAll()
      const states = await mapWithLimit(projects, CONCURRENCY, project => stateOf(project.path))
      return Object.fromEntries(projects.map((project, index) => [project.id, states[index] as FolderState]))
    },
  }
}
