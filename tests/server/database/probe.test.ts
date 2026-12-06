import { afterEach, describe, expect, it } from 'vitest'
import { createDatabaseProbe } from '../../../server/database/probe'
import { createTestDatabase, type TestDatabase } from '../../helpers/database'

describe('createDatabaseProbe', () => {
  let database: TestDatabase | undefined

  afterEach(async () => {
    await database?.dispose()
    database = undefined
  })

  it('reports reachable when the migrated database answers', async () => {
    database = await createTestDatabase()
    const prisma = database.prisma

    await expect(createDatabaseProbe(() => prisma).isReachable()).resolves.toBe(true)
  })

  it('reports unreachable when migrations have not been applied', async () => {
    database = await createTestDatabase({ migrate: false })
    const prisma = database.prisma

    await expect(createDatabaseProbe(() => prisma).isReachable()).resolves.toBe(false)
  })

  it('reports unreachable when the client cannot be created', async () => {
    const probe = createDatabaseProbe(() => {
      throw new Error('DATABASE_URL is not set')
    })

    await expect(probe.isReachable()).resolves.toBe(false)
  })
})
