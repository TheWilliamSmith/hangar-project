import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { DomainError } from '../../../../server/errors/domain-error'
import { createProjectRepository } from '../../../../server/repositories/project-repository'
import { createStatsService } from '../../../../server/services/stats/stats-service'
import type { PathValidator } from '../../../../server/types/project'
import type { CachedHistoryReader, RepositoryHistory } from '../../../../server/types/stats'
import { createTestDatabase, type TestDatabase } from '../../../helpers/database'

const now = new Date('2026-12-07T12:00:00.000Z')
const recent: RepositoryHistory = {
  headAt: Date.parse('2026-12-07T09:00:00Z'),
  commits: [{ at: Date.parse('2026-12-07T09:00:00Z'), message: 'feat: stats' }],
}

describe('StatsService', () => {
  let database: TestDatabase

  const paths: PathValidator = {
    resolve: async (path) => {
      if (path === '/outside') {
        throw new DomainError('invalid_path', 'Path must be inside the projects root')
      }
      return `/real${path}`
    },
  }

  function histories(): CachedHistoryReader & { read: ReturnType<typeof vi.fn>, clear: ReturnType<typeof vi.fn> } {
    return {
      read: vi.fn(async (path: string) => {
        if (path === '/real/dev/broken') {
          throw new Error('corrupt')
        }
        return path === '/real/dev/app' ? recent : null
      }),
      clear: vi.fn(),
    }
  }

  beforeAll(async () => {
    database = await createTestDatabase()
    const group = await database.prisma.project.create({ data: { name: 'group', path: '/dev/group' } })
    await database.prisma.project.create({ data: { name: 'app', path: '/dev/app', parentId: group.id } })
    await database.prisma.project.create({ data: { name: 'broken', path: '/dev/broken' } })
    await database.prisma.project.create({ data: { name: 'escaped', path: '/outside' } })
  })

  afterAll(async () => {
    await database.dispose()
  })

  it('builds the stats from the history of each project', async () => {
    const reader = histories()
    const service = createStatsService(createProjectRepository(database.prisma), paths, reader, () => now)

    const stats = await service.get({ range: '7d', timezoneOffset: 0, refresh: false })

    expect(stats.totals).toMatchObject({ commits: 1, committedProjects: 1, tracked: 1, projects: 3 })
    expect(stats.recent).toEqual([expect.objectContaining({ kind: 'commit', message: 'feat: stats' })])
    expect(reader.read).not.toHaveBeenCalledWith('/real/outside')
    expect(reader.read).not.toHaveBeenCalledWith('/outside')
    expect(reader.clear).not.toHaveBeenCalled()
  })

  it('clears the cached histories on refresh', async () => {
    const reader = histories()
    const service = createStatsService(createProjectRepository(database.prisma), paths, reader, () => now)

    await service.get({ range: '30d', timezoneOffset: -60, refresh: true })

    expect(reader.clear).toHaveBeenCalledOnce()
  })
})
