import { access, constants, stat } from 'node:fs/promises'
import type { FolderState, HealthReport } from '../../../shared/types/health'
import type { DatabaseProbe, FolderChecker, HealthChecker } from '../../types/health'

async function isReadableDirectory(path: string): Promise<boolean> {
  if (!path) {
    return false
  }
  try {
    const info = await stat(path)
    await access(path, constants.R_OK)
    return info.isDirectory()
  }
  catch {
    return false
  }
}

async function checkFolders(folders: FolderChecker): Promise<Record<string, FolderState>> {
  try {
    return await folders.check()
  }
  catch {
    return {}
  }
}

export function createHealthChecker(projectsRoot: string, database: DatabaseProbe, folders: FolderChecker): HealthChecker {
  return {
    async check(): Promise<HealthReport> {
      const [projectsRootReadable, databaseReachable] = await Promise.all([
        isReadableDirectory(projectsRoot),
        database.isReachable(),
      ])
      const ready = projectsRootReadable && databaseReachable
      return {
        status: ready ? 'ok' : 'degraded',
        projectsRootReadable,
        databaseReachable,
        folders: ready ? await checkFolders(folders) : {},
      }
    },
  }
}
