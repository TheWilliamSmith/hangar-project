import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { DomainError } from '../../../../server/errors/domain-error'
import { createProjectRepository } from '../../../../server/repositories/project-repository'
import { createInsightService, createProjectInspector } from '../../../../server/services/project/insight-service'
import type { GitInspector } from '../../../../server/types/insight'
import type { PathValidator } from '../../../../server/types/project'
import type { StackDetector } from '../../../../server/types/stack'
import { createTestDatabase, type TestDatabase } from '../../../helpers/database'

describe('InsightService', () => {
  let database: TestDatabase

  const paths: PathValidator = {
    resolve: async (path) => {
      if (path === '/outside') {
        throw new DomainError('invalid_path', 'Path must be inside the projects root')
      }
      return `/real${path}`
    },
  }
  const detector: StackDetector = {
    detect: async path => (path === '/real/dev/web' ? ['nuxt', 'node'] : []),
  }
  const remote = { provider: 'github' as const, url: 'https://github.com/me/web' }
  const git: GitInspector = {
    branch: async path => (path === '/real/dev/web' ? 'main' : null),
    remote: async path => (path === '/real/dev/web' ? remote : null),
    details: async () => null,
  }

  beforeAll(async () => {
    database = await createTestDatabase()
  })

  afterAll(async () => {
    await database.dispose()
  })

  it('inspects the resolved path of every project and skips invalid ones', async () => {
    const web = await database.prisma.project.create({ data: { name: 'web', path: '/dev/web' } })
    const docs = await database.prisma.project.create({ data: { name: 'docs', path: '/dev/docs' } })
    const escaped = await database.prisma.project.create({ data: { name: 'escaped', path: '/outside' } })
    const service = createInsightService(createProjectRepository(database.prisma), paths, createProjectInspector(detector, git))

    await expect(service.list()).resolves.toEqual({
      [web.id]: { stacks: ['nuxt', 'node'], branch: 'main', remote },
      [docs.id]: { stacks: [], branch: null, remote: null },
      [escaped.id]: { stacks: [], branch: null, remote: null },
    })
  })
})
