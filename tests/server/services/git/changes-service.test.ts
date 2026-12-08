import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { DomainError } from '../../../../server/errors/domain-error'
import { createProjectRepository } from '../../../../server/repositories/project-repository'
import { createChangesService, hasPendingWork } from '../../../../server/services/git/changes-service'
import { createChangesSnapshots } from '../../../../server/services/git/changes-snapshots'
import type { WorkingTreeInspector } from '../../../../server/types/changes'
import type { PathValidator } from '../../../../server/types/project'
import type { RepositoryChanges } from '../../../../shared/types/changes'
import { createTestDatabase, type TestDatabase } from '../../../helpers/database'

const clean: RepositoryChanges = {
  branch: 'main',
  upstream: 'origin/main',
  files: [],
  fileCount: 0,
  unpushed: [],
  unpushedCount: 0,
  behind: 2,
}

const dirty: RepositoryChanges = {
  ...clean,
  files: [{ path: 'src/app.ts', status: 'modified', staged: false }],
  fileCount: 1,
}

const ahead: RepositoryChanges = {
  ...clean,
  unpushed: [{ oid: 'a1b2c3d', message: 'feat: cards', date: '2026-12-07T10:00:00.000Z' }],
  unpushedCount: 1,
}

describe('ChangesService', () => {
  let database: TestDatabase

  const paths: PathValidator = {
    resolve: async (path) => {
      if (path === '/outside') {
        throw new DomainError('invalid_path', 'Path must be inside the projects root')
      }
      return `/real${path}`
    },
  }
  const byPath: Record<string, RepositoryChanges | null> = {
    '/real/dev/dirty': dirty,
    '/real/dev/ahead': ahead,
    '/real/dev/clean': clean,
    '/real/dev/plain': null,
  }
  const inspected: string[] = []
  const inspector: WorkingTreeInspector = {
    inspect: async (path) => {
      inspected.push(path)
      if (path === '/real/dev/broken') {
        throw new Error('corrupt repository')
      }
      return byPath[path] ?? null
    },
  }

  beforeAll(async () => {
    database = await createTestDatabase()
  })

  afterAll(async () => {
    await database.dispose()
  })

  it('detects pending work from changed files or unpushed commits', () => {
    expect(hasPendingWork(clean)).toBe(false)
    expect(hasPendingWork(dirty)).toBe(true)
    expect(hasPendingWork(ahead)).toBe(true)
  })

  it('lists only the projects with pending work, hidden ones included', async () => {
    const create = (name: string, path: string, hideChanges = false) =>
      database.prisma.project.create({ data: { name, path, hideChanges } })
    const dirtyProject = await create('dirty', '/dev/dirty')
    const aheadProject = await create('ahead', '/dev/ahead', true)
    await create('clean', '/dev/clean')
    await create('plain', '/dev/plain')
    await create('broken', '/dev/broken')
    await create('escaped', '/outside')
    const service = createChangesService(createProjectRepository(database.prisma), paths, inspector, createChangesSnapshots())

    const changes = await service.list()

    expect(changes).toEqual(expect.arrayContaining([
      { projectId: dirtyProject.id, ...dirty },
      { projectId: aheadProject.id, ...ahead },
    ]))
    expect(changes).toHaveLength(2)
    expect(inspected).not.toContain('/outside')
    expect(inspected).not.toContain('/real/outside')
  })

  it('keeps the listed changes in a snapshot until a refresh', async () => {
    const service = createChangesService(createProjectRepository(database.prisma), paths, inspector, createChangesSnapshots())
    const first = await service.snapshot({ refresh: false })
    const count = inspected.length

    const cached = await service.snapshot({ refresh: false })
    expect(cached).toBe(first)
    expect(inspected).toHaveLength(count)

    const fresh = await service.snapshot({ refresh: true })
    expect(fresh.changes).toEqual(first.changes)
    expect(inspected.length).toBeGreaterThan(count)
  })
})
