import type { PrismaClient } from '../generated/prisma/client'
import type { DatabaseProbe } from '../types/health'

export function createDatabaseProbe(getClient: () => PrismaClient): DatabaseProbe {
  return {
    async isReachable(): Promise<boolean> {
      try {
        await getClient().project.findFirst({ select: { id: true } })
        return true
      }
      catch {
        return false
      }
    },
  }
}
