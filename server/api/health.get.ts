import { createDatabaseProbe } from '../database/probe'
import { createHealthChecker } from '../services/health/health'

export default defineEventHandler(async (event) => {
  const { projectsRoot } = useRuntimeConfig(event)
  const report = await createHealthChecker(projectsRoot, createDatabaseProbe(usePrisma), useFolderChecker(event)).check()
  if (report.status !== 'ok') {
    setResponseStatus(event, 503)
  }
  return report
})
