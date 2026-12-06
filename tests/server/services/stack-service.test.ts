import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createProjectRepository } from '../../../server/repositories/project-repository'
import { createStackService } from '../../../server/services/stack-service'
import type { StackDetector } from '../../../server/types/stack'
import { createTestDatabase, type TestDatabase } from '../../helpers/database'

describe('StackService', () => {
  let database: TestDatabase

  beforeAll(async () => {
    database = await createTestDatabase()
  })

  afterAll(async () => {
    await database.dispose()
  })

  it('returns the detected stack of every project by id', async () => {
    const web = await database.prisma.project.create({ data: { name: 'web', path: '/dev/web' } })
    const docs = await database.prisma.project.create({ data: { name: 'docs', path: '/dev/docs' } })
    const detector: StackDetector = {
      detect: async path => (path === '/dev/web' ? ['nuxt', 'node'] : []),
    }

    await expect(createStackService(createProjectRepository(database.prisma), detector).list()).resolves.toEqual({
      [web.id]: ['nuxt', 'node'],
      [docs.id]: [],
    })
  })
})
