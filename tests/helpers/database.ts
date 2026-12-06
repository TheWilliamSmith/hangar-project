import { execFileSync } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createPrismaClient } from '../../server/database/client'
import type { PrismaClient } from '../../server/generated/prisma/client'

export interface TestDatabase {
  url: string
  prisma: PrismaClient
  dispose(): Promise<void>
}

export async function createTestDatabase(options: { migrate: boolean } = { migrate: true }): Promise<TestDatabase> {
  const directory = await mkdtemp(join(tmpdir(), 'hangar-db-'))
  const url = `file:${join(directory, 'test.db')}`
  if (options.migrate) {
    execFileSync('node_modules/.bin/prisma', ['migrate', 'deploy'], {
      env: { ...process.env, DATABASE_URL: url },
      stdio: 'ignore',
    })
  }
  const prisma = createPrismaClient(url)
  return {
    url,
    prisma,
    async dispose() {
      await prisma.$disconnect()
      await rm(directory, { recursive: true, force: true })
    },
  }
}
