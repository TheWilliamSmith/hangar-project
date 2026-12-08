import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createProjectRepository } from '../../../../server/repositories/project-repository'
import { createSettingsRepository } from '../../../../server/repositories/settings-repository'
import { createConfigService } from '../../../../server/services/config/config-service'
import { createProjectService } from '../../../../server/services/project/project-service'
import { createPathValidator } from '../../../../server/services/security/path-validator'
import { createSettingsService } from '../../../../server/services/settings/settings-service'
import type { ConfigService } from '../../../../server/types/config'
import type { ProjectService } from '../../../../server/types/project'
import type { ConfigFile, ConfigProject } from '../../../../shared/schemas/config'
import { DEFAULT_SETTINGS } from '../../../../shared/types/settings'
import { createTestDatabase, type TestDatabase } from '../../../helpers/database'
import { createProjectsRoot, type ProjectsRootFixture } from '../../../helpers/projects-root'

const clock = new Date('2026-12-08T09:00:00.000Z')

describe('ConfigService', () => {
  let database: TestDatabase
  let fixture: ProjectsRootFixture
  let projects: ProjectService
  let service: ConfigService

  beforeAll(async () => {
    database = await createTestDatabase()
    fixture = await createProjectsRoot()
    const repository = createProjectRepository(database.prisma)
    const paths = createPathValidator(fixture.root)
    projects = createProjectService(repository, paths, () => clock)
    service = createConfigService(repository, projects, paths, createSettingsService(createSettingsRepository(database.prisma)), () => clock)
  })

  afterAll(async () => {
    await database.dispose()
    await fixture.dispose()
  })

  beforeEach(async () => {
    await database.prisma.project.deleteMany()
    await database.prisma.settings.deleteMany()
  })

  function entry(overrides: Partial<ConfigProject>): ConfigProject {
    return {
      name: 'project',
      path: fixture.dir('hangar'),
      parentPath: null,
      pinned: false,
      hideChanges: false,
      archived: false,
      tags: [],
      links: [],
      runCommands: [],
      notes: '',
      ...overrides,
    }
  }

  function file(items: ConfigProject[], settings: ConfigFile['settings'] = {}): ConfigFile {
    return { app: 'hangar', version: 1, exportedAt: clock.toISOString(), settings, projects: items }
  }

  async function names(): Promise<Record<string, string | null>> {
    const records = await database.prisma.project.findMany({ include: { parent: true }, orderBy: { path: 'asc' } })
    return Object.fromEntries(records.map(record => [record.name, record.parent?.name ?? null]))
  }

  it('exports the settings and every project with its group path', async () => {
    const group = await projects.create({ name: 'group', path: fixture.dir('group'), parentId: null, pinned: true, tags: ['work'] })
    const api = await projects.create({ name: 'api', path: fixture.dir('group', 'api'), parentId: group.id, pinned: false, tags: [] })
    await projects.update(api.id, { notes: 'Rotate the keys', archived: true, runCommands: ['pnpm dev'] })

    const exported = await service.export()

    expect(exported).toMatchObject({ app: 'hangar', version: 1, exportedAt: clock.toISOString(), settings: DEFAULT_SETTINGS })
    expect(exported.projects).toEqual([
      entry({ name: 'group', path: fixture.dir('group'), pinned: true, tags: ['work'] }),
      entry({ name: 'api', path: fixture.dir('group', 'api'), parentPath: fixture.dir('group'), archived: true, runCommands: ['pnpm dev'], notes: 'Rotate the keys' }),
    ])
  })

  it('previews an import without writing anything', async () => {
    await projects.create({ name: 'hangar', path: fixture.dir('hangar'), parentId: null, pinned: false, tags: [] })

    const result = await service.import({
      config: file([entry({ name: 'renamed' }), entry({ name: 'other', path: fixture.dir('other') })], { vscodeWindow: 'current' }),
      apply: false,
    })

    expect(result).toEqual({ created: 1, updated: 1, skipped: [], applied: false })
    await expect(names()).resolves.toEqual({ hangar: null })
    await expect(database.prisma.settings.count()).resolves.toBe(0)
  })

  it('adds new projects, updates known ones by folder and replaces the settings', async () => {
    await projects.create({ name: 'hangar', path: fixture.dir('hangar'), parentId: null, pinned: false, tags: [] })

    const result = await service.import({
      config: file([
        entry({ name: 'renamed', pinned: true, tags: ['tools'], notes: 'Keep me' }),
        entry({ name: 'api', path: fixture.dir('group', 'api'), parentPath: fixture.dir('group'), archived: true }),
        entry({ name: 'group', path: fixture.dir('group') }),
      ], { vscodeWindow: 'current' }),
      apply: true,
    })

    expect(result).toEqual({ created: 2, updated: 1, skipped: [], applied: true })
    await expect(names()).resolves.toEqual({ group: null, api: 'group', renamed: null })
    await expect(database.prisma.project.findUniqueOrThrow({ where: { path: fixture.dir('hangar') } })).resolves.toMatchObject({ pinned: true, tags: 'tools', notes: 'Keep me' })
    await expect(database.prisma.project.findUniqueOrThrow({ where: { path: fixture.dir('group', 'api') } })).resolves.toMatchObject({ archivedAt: clock })
    await expect(service.export()).resolves.toMatchObject({ settings: { vscodeWindow: 'current' } })
  })

  it('never removes a project missing from the file', async () => {
    await projects.create({ name: 'hangar', path: fixture.dir('hangar'), parentId: null, pinned: false, tags: [] })

    await service.import({ config: file([entry({ name: 'other', path: fixture.dir('other') })]), apply: true })

    await expect(names()).resolves.toEqual({ hangar: null, other: null })
  })

  it('skips folders that are missing, outside the root or whose group is skipped', async () => {
    const result = await service.import({
      config: file([
        entry({ name: 'gone', path: fixture.dir('gone') }),
        entry({ name: 'outside', path: fixture.outside }),
        entry({ name: 'escape', path: fixture.dir('escape') }),
        entry({ name: 'orphan', path: fixture.dir('gone', 'child'), parentPath: fixture.dir('gone') }),
        entry({ name: 'api', path: fixture.dir('group', 'api'), parentPath: fixture.dir('group') }),
        entry({ name: 'misplaced', path: fixture.dir('other'), parentPath: fixture.dir('hangar') }),
        entry({ name: 'hangar', path: fixture.dir('hangar') }),
        entry({ name: 'alias', path: fixture.dir('alias') }),
      ]),
      apply: true,
    })

    expect(result.created).toBe(1)
    expect(result.skipped).toEqual([
      { path: fixture.outside, reason: 'Path must be inside the projects root' },
      { path: fixture.dir('gone'), reason: 'Path does not exist' },
      { path: fixture.dir('escape'), reason: 'Path must be inside the projects root' },
      { path: fixture.dir('other'), reason: 'Project folder must be inside its group folder' },
      { path: fixture.dir('alias'), reason: 'Another project of the file uses the same folder' },
      { path: fixture.dir('gone', 'child'), reason: 'Path does not exist' },
      { path: fixture.dir('group', 'api'), reason: `Its group ${fixture.dir('group')} is not imported` },
    ])
    await expect(names()).resolves.toEqual({ hangar: null })
  })

  it('attaches a project to a group already in Hangar', async () => {
    await projects.create({ name: 'group', path: fixture.dir('group'), parentId: null, pinned: false, tags: [] })

    await service.import({ config: file([entry({ name: 'api', path: fixture.dir('group', 'api'), parentPath: fixture.dir('group') })]), apply: true })

    await expect(names()).resolves.toEqual({ group: null, api: 'group' })
  })

  it('imports its own export unchanged', async () => {
    const group = await projects.create({ name: 'group', path: fixture.dir('group'), parentId: null, pinned: true, tags: ['work'] })
    await projects.create({ name: 'api', path: fixture.dir('group', 'api'), parentId: group.id, pinned: false, tags: [] })
    const exported = await service.export()

    await database.prisma.project.deleteMany()
    await expect(service.import({ config: exported, apply: true })).resolves.toEqual({ created: 2, updated: 0, skipped: [], applied: true })

    await expect(service.export()).resolves.toEqual(exported)
  })
})
