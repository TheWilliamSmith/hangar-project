import { access, constants, stat } from 'node:fs/promises'
import type { HealthReport } from '../../shared/types/health'
import type { DatabaseProbe, HealthChecker } from '../types/health'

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

export function createHealthChecker(projectsRoot: string, database: DatabaseProbe): HealthChecker {
  return {
    async check(): Promise<HealthReport> {
      const [projectsRootReadable, databaseReachable] = await Promise.all([
        isReadableDirectory(projectsRoot),
        database.isReachable(),
      ])
      return {
        status: projectsRootReadable && databaseReachable ? 'ok' : 'degraded',
        projectsRootReadable,
        databaseReachable,
      }
    },
  }
}
