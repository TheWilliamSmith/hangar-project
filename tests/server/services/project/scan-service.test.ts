import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createProjectRepository } from '../../../../server/repositories/project-repository'
import { createProjectScanner } from '../../../../server/services/project/project-scanner'
import { createProjectService } from '../../../../server/services/project/project-service'
import { createScanService } from '../../../../server/services/project/scan-service'
import { createPathValidator } from '../../../../server/services/security/path-validator'
import type { ProjectService } from '../../../../server/types/project'
import type { ScanService } from '../../../../server/types/scan'
import { createTestDatabase, type TestDatabase } from '../../../helpers/database'
import { createScanRoot, type ScanRootFixture } from '../../../helpers/scan-root'

describe('ScanService', () => {
  let database: TestDatabase
  let fixture: ScanRootFixture
  let projects: ProjectService
  let service: ScanService

  beforeAll(async () => {
    database = await createTestDatabase()
    fixture = await createScanRoot()
    const repository = createProjectRepository(database.prisma)
    projects = createProjectService(repository, createPathValidator(fixture.root))
    service = createScanService(createProjectScanner(fixture.root), repository, projects)
  })

  afterAll(async () => {
    await database.dispose()
    await fixture.dispose()
  })

  beforeEach(async () => {
    await database.prisma.project.deleteMany()
  })

  it('marks folders that are already registered', async () => {
    const existing = await projects.create({ name: 'api', path: fixture.dir('group', 'api'), parentId: null, pinned: false, tags: [] })

    const { nodes } = await service.scan()
    const group = nodes.find(node => node.name === 'group')

    expect(group?.existingId).toBeNull()
    expect(group?.children.find(child => child.name === 'api')?.existingId).toBe(existing.id)
  })

  it('imports a group with its projects whatever the order', async () => {
    const result = await service.import({
      items: [
        { name: 'web', path: fixture.dir('group', 'web') },
        { name: 'group', path: fixture.dir('group') },
        { name: 'api', path: fixture.dir('group', 'api') },
      ],
    })

    expect(result).toEqual({ created: 3, skipped: [] })
    const [group] = await projects.list()
    expect(group?.name).toBe('group')
    expect(group?.children.map(child => child.name)).toEqual(['api', 'web'])
  })

  it('attaches projects to the closest imported ancestor when a group is not selected', async () => {
    await service.import({
      items: [
        { name: 'mono', path: fixture.dir('mono') },
        { name: 'ui', path: fixture.dir('mono', 'packages', 'ui') },
      ],
    })

    const [mono] = await projects.list()
    expect(mono?.children.map(child => child.name)).toEqual(['ui'])
  })

  it('attaches imported projects to an existing group', async () => {
    const group = await projects.create({ name: 'group', path: fixture.dir('group'), parentId: null, pinned: false, tags: [] })

    await service.import({ items: [{ name: 'api', path: fixture.dir('group', 'api') }] })

    const [root] = await projects.list()
    expect(root?.id).toBe(group.id)
    expect(root?.children.map(child => child.name)).toEqual(['api'])
  })

  it('skips folders that cannot be imported and keeps going', async () => {
    await projects.create({ name: 'solo', path: fixture.dir('solo'), parentId: null, pinned: false, tags: [] })

    const result = await service.import({
      items: [
        { name: 'solo', path: fixture.dir('solo') },
        { name: 'secret', path: fixture.dir('link', 'secret') },
        { name: 'worktree', path: fixture.dir('worktree') },
      ],
    })

    expect(result.created).toBe(1)
    expect(result.skipped).toEqual([
      { path: fixture.dir('solo'), reason: 'A project with this path already exists' },
      { path: fixture.dir('link', 'secret'), reason: 'Path must be inside the projects root' },
    ])
  })
})
