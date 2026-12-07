import type { PrismaClient } from '../generated/prisma/client'
import type { SettingsRepository } from '../types/settings'

const SINGLETON_ID = 1

export function createSettingsRepository(prisma: PrismaClient): SettingsRepository {
  return {
    find: () => prisma.settings.findUnique({ where: { id: SINGLETON_ID } }),
    save: data => prisma.settings.upsert({
      where: { id: SINGLETON_ID },
      create: { id: SINGLETON_ID, ...data },
      update: data,
    }),
  }
}
