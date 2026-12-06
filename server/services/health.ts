import { access, constants, stat } from 'node:fs/promises'
import type { HealthChecker, HealthReport } from '../types/health'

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

export function createHealthChecker(projectsRoot: string): HealthChecker {
  return {
    async check(): Promise<HealthReport> {
      const projectsRootReadable = await isReadableDirectory(projectsRoot)
      return {
        status: projectsRootReadable ? 'ok' : 'degraded',
        projectsRootReadable,
      }
    },
  }
}
