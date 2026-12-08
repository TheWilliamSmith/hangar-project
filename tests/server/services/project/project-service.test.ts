import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createProjectRepository } from '../../../../server/repositories/project-repository'
import { createProjectService } from '../../../../server/services/project/project-service'
import { createPathValidator } from '../../../../server/services/security/path-validator'
import type { ProjectService } from '../../../../server/types/project'
import { DEFAULT_SETTINGS } from '../../../../shared/types/settings'
import { createTestDatabase, type TestDatabase } from '../../../helpers/database'
import { createProjectsRoot, type ProjectsRootFixture } from '../../../helpers/projects-root'

describe('ProjectService', () => {
  let database: TestDatabase
  let fixture: ProjectsRootFixture
  let service: ProjectService

  beforeAll(async () => {
    database = await createTestDatabase()
    fixture = await createProjectsRoot()
    service = createProjectService(createProjectRepository(database.prisma), createPathValidator(fixture.root))
  })

  afterAll(async () => {
    await database.dispose()
    await fixture.dispose()
  })

  beforeEach(async () => {
    await database.prisma.project.deleteMany()
  })

  function createGroup() {
    return service.create({ name: 'group', path: fixture.dir('group'), parentId: null, pinned: false, tags: [] })
  }

  describe('create', () => {
    it('stores a path typed from the home folder as its full path', async () => {
      const fromHome = createProjectService(createProjectRepository(database.prisma), createPathValidator(fixture.root, fixture.root))

      const project = await fromHome.create({ name: 'group', path: '~/group', parentId: null, pinned: false, tags: [] })

      expect(project.path).toBe(fixture.dir('group'))
    })

    it('stores the canonical path and returns the project', async () => {
      const project = await service.create({
        name: 'hangar',
        path: fixture.dir('alias'),
        parentId: null,
        pinned: true,
        tags: ['nuxt', 'docker'],
      })

      expect(project).toMatchObject({
        name: 'hangar',
        path: fixture.dir('hangar'),
        parentId: null,
        pinned: true,
        tags: ['nuxt', 'docker'],
        lastOpenedAt: null,
      })
    })

    it('rejects a path outside the projects root', async () => {
      await expect(
        service.create({ name: 'outside', path: fixture.outside, parentId: null, pinned: false, tags: [] }),
      ).rejects.toMatchObject({ kind: 'invalid_path' })
    })

    it('rejects a path already used by another project', async () => {
      await service.create({ name: 'hangar', path: fixture.dir('hangar'), parentId: null, pinned: false, tags: [] })

      await expect(
        service.create({ name: 'alias', path: fixture.dir('alias'), parentId: null, pinned: false, tags: [] }),
      ).rejects.toMatchObject({ kind: 'path_taken' })
    })

    it('attaches a project to a group that contains its folder', async () => {
      const group = await createGroup()

      const api = await service.create({ name: 'api', path: fixture.dir('group', 'api'), parentId: group.id, pinned: false, tags: [] })

      expect(api.parentId).toBe(group.id)
    })

    it('rejects a group whose folder does not contain the project folder', async () => {
      const group = await createGroup()

      await expect(
        service.create({ name: 'other', path: fixture.dir('other'), parentId: group.id, pinned: false, tags: [] }),
      ).rejects.toMatchObject({ kind: 'invalid_parent', message: 'Project folder must be inside its group folder' })
    })

    it('rejects a group that does not exist', async () => {
      await expect(
        service.create({ name: 'api', path: fixture.dir('group', 'api'), parentId: 'missing', pinned: false, tags: [] }),
      ).rejects.toMatchObject({ kind: 'invalid_parent', message: 'Group not found' })
    })

    it('attaches a project to a sub-group', async () => {
      const group = await createGroup()
      const web = await service.create({ name: 'web', path: fixture.dir('group', 'web'), parentId: group.id, pinned: false, tags: [] })

      const ui = await service.create({ name: 'ui', path: fixture.dir('group', 'web', 'packages', 'ui'), parentId: web.id, pinned: false, tags: [] })

      expect(ui.parentId).toBe(web.id)
    })
  })

  describe('list', () => {
    it('nests sub-groups at any depth', async () => {
      const group = await createGroup()
      const web = await service.create({ name: 'web', path: fixture.dir('group', 'web'), parentId: group.id, pinned: false, tags: [] })
      await service.create({ name: 'ui', path: fixture.dir('group', 'web', 'packages', 'ui'), parentId: web.id, pinned: false, tags: [] })

      const [root] = await service.list()

      expect(root?.children[0]?.name).toBe('web')
      expect(root?.children[0]?.children.map(child => child.name)).toEqual(['ui'])
    })

    it('returns top-level projects with their children, pinned first', async () => {
      const group = await createGroup()
      await service.create({ name: 'web', path: fixture.dir('group', 'web'), parentId: group.id, pinned: false, tags: [] })
      await service.create({ name: 'api', path: fixture.dir('group', 'api'), parentId: group.id, pinned: false, tags: [] })
      await service.create({ name: 'hangar', path: fixture.dir('hangar'), parentId: null, pinned: true, tags: [] })

      const projects = await service.list()

      expect(projects.map(project => project.name)).toEqual(['hangar', 'group'])
      expect(projects[1]?.children.map(child => child.name)).toEqual(['api', 'web'])
      expect(projects[0]?.children).toEqual([])
    })
  })

  describe('get', () => {
    it('rejects an unknown id', async () => {
      await expect(service.get('missing')).rejects.toMatchObject({ kind: 'not_found' })
    })
  })

  describe('update', () => {
    it('updates only the given fields', async () => {
      const project = await service.create({ name: 'hangar', path: fixture.dir('hangar'), parentId: null, pinned: false, tags: ['nuxt'] })

      const updated = await service.update(project.id, { name: 'Hangar', pinned: true })

      expect(updated).toMatchObject({ name: 'Hangar', path: fixture.dir('hangar'), pinned: true, hideChanges: false, tags: ['nuxt'] })
    })

    it('hides a project from the changes view and keeps the flag on later edits', async () => {
      const project = await service.create({ name: 'hangar', path: fixture.dir('hangar'), parentId: null, pinned: false, tags: [] })

      await service.update(project.id, { hideChanges: true })
      const renamed = await service.update(project.id, { name: 'Hangar' })

      expect(renamed).toMatchObject({ name: 'Hangar', hideChanges: true })
    })

    it('starts without links, replaces them on update and keeps them on other edits', async () => {
      const project = await service.create({ name: 'hangar', path: fixture.dir('hangar'), parentId: null, pinned: false, tags: [] })
      const links = [
        { label: 'Local', url: 'http://localhost:3000/', icon: 'laptop' as const },
        { label: 'Mockups', url: 'https://www.figma.com/design/abc', icon: 'figma' as const },
      ]

      expect(project.links).toEqual([])
      await expect(service.update(project.id, { links })).resolves.toMatchObject({ links })
      await expect(service.update(project.id, { pinned: true })).resolves.toMatchObject({ links })
      await expect(service.update(project.id, { links: [] })).resolves.toMatchObject({ links: [] })
      await expect(database.prisma.project.findUniqueOrThrow({ where: { id: project.id } })).resolves.toMatchObject({ links: '' })
    })

    it('saves notes with the time of the change and clears the time with the notes', async () => {
      const clock = new Date('2026-12-08T09:00:00.000Z')
      const timed = createProjectService(createProjectRepository(database.prisma), createPathValidator(fixture.root), () => clock)
      const project = await timed.create({ name: 'hangar', path: fixture.dir('hangar'), parentId: null, pinned: false, tags: [] })

      expect(project).toMatchObject({ notes: '', notesUpdatedAt: null })
      await expect(timed.update(project.id, { notes: 'Ship the notes feature' })).resolves.toMatchObject({
        notes: 'Ship the notes feature',
        notesUpdatedAt: clock.toISOString(),
      })
      await expect(timed.update(project.id, { notes: '' })).resolves.toMatchObject({ notes: '', notesUpdatedAt: null })
    })

    it('keeps the notes date when other fields or the same notes are saved', async () => {
      let clock = new Date('2026-12-08T09:00:00.000Z')
      const timed = createProjectService(createProjectRepository(database.prisma), createPathValidator(fixture.root), () => clock)
      const project = await timed.create({ name: 'hangar', path: fixture.dir('hangar'), parentId: null, pinned: false, tags: [] })
      await timed.update(project.id, { notes: 'Remember the cache' })

      clock = new Date('2026-12-09T09:00:00.000Z')
      await timed.update(project.id, { pinned: true })
      const same = await timed.update(project.id, { notes: 'Remember the cache' })

      expect(same).toMatchObject({ notes: 'Remember the cache', notesUpdatedAt: '2026-12-08T09:00:00.000Z' })
    })

    it('archives a project once and restores it', async () => {
      let clock = new Date('2026-12-08T09:00:00.000Z')
      const timed = createProjectService(createProjectRepository(database.prisma), createPathValidator(fixture.root), () => clock)
      const project = await timed.create({ name: 'hangar', path: fixture.dir('hangar'), parentId: null, pinned: false, tags: [] })

      expect(project.archivedAt).toBeNull()
      await expect(timed.update(project.id, { archived: true })).resolves.toMatchObject({ archivedAt: '2026-12-08T09:00:00.000Z' })
      clock = new Date('2026-12-09T09:00:00.000Z')
      await expect(timed.update(project.id, { archived: true })).resolves.toMatchObject({ archivedAt: '2026-12-08T09:00:00.000Z' })
      await expect(timed.update(project.id, { pinned: true })).resolves.toMatchObject({ archivedAt: '2026-12-08T09:00:00.000Z' })
      await expect(timed.update(project.id, { archived: false })).resolves.toMatchObject({ archivedAt: null })
    })

    it('moves a project into a group and out of it', async () => {
      const group = await createGroup()
      const api = await service.create({ name: 'api', path: fixture.dir('group', 'api'), parentId: null, pinned: false, tags: [] })

      await expect(service.update(api.id, { parentId: group.id })).resolves.toMatchObject({ parentId: group.id })
      await expect(service.update(api.id, { parentId: null })).resolves.toMatchObject({ parentId: null })
    })

    it('rejects a project as its own group', async () => {
      const group = await createGroup()

      await expect(service.update(group.id, { parentId: group.id })).rejects.toMatchObject({ kind: 'invalid_parent' })
    })

    it('moves a group with its children into another group', async () => {
      const web = await service.create({ name: 'web', path: fixture.dir('group', 'web'), parentId: null, pinned: false, tags: [] })
      await service.create({ name: 'ui', path: fixture.dir('group', 'web', 'packages', 'ui'), parentId: web.id, pinned: false, tags: [] })
      const group = await createGroup()

      await service.update(web.id, { parentId: group.id })

      const [root] = await service.list()
      expect(root?.children[0]?.children.map(child => child.name)).toEqual(['ui'])
    })

    it('rejects a descendant as group', async () => {
      const group = await createGroup()
      const web = await service.create({ name: 'web', path: fixture.dir('group', 'web'), parentId: group.id, pinned: false, tags: [] })

      await expect(service.update(group.id, { parentId: web.id })).rejects.toMatchObject({ kind: 'invalid_parent' })
    })

    it('rejects a group path that no longer contains its children', async () => {
      const group = await createGroup()
      await service.create({ name: 'api', path: fixture.dir('group', 'api'), parentId: group.id, pinned: false, tags: [] })

      await expect(service.update(group.id, { path: fixture.dir('other') })).rejects.toMatchObject({ kind: 'invalid_path' })
    })

    it('rejects a path used by another project', async () => {
      await service.create({ name: 'hangar', path: fixture.dir('hangar'), parentId: null, pinned: false, tags: [] })
      const other = await service.create({ name: 'other', path: fixture.dir('other'), parentId: null, pinned: false, tags: [] })

      await expect(service.update(other.id, { path: fixture.dir('hangar') })).rejects.toMatchObject({ kind: 'path_taken' })
    })

    it('rejects an unknown id', async () => {
      await expect(service.update('missing', { name: 'x' })).rejects.toMatchObject({ kind: 'not_found' })
    })
  })

  describe('open', () => {
    it('records the opening time and returns the deep link', async () => {
      const openedAt = new Date('2026-12-06T09:30:00.000Z')
      const clocked = createProjectService(createProjectRepository(database.prisma), createPathValidator(fixture.root), () => openedAt)
      const project = await clocked.create({ name: 'hangar', path: fixture.dir('hangar'), parentId: null, pinned: false, tags: [] })

      const result = await clocked.open(project.id, 'warp-tab', DEFAULT_SETTINGS)

      expect(result).toEqual({ url: `warp://action/new_tab?path=${encodeURIComponent(fixture.dir('hangar'))}` })
      await expect(clocked.get(project.id)).resolves.toMatchObject({ lastOpenedAt: openedAt.toISOString() })
    })

    it('rejects an unknown id', async () => {
      await expect(service.open('missing', 'vscode', DEFAULT_SETTINGS)).rejects.toMatchObject({ kind: 'not_found' })
    })
  })

  describe('remove', () => {
    it('deletes a group with its children', async () => {
      const group = await createGroup()
      await service.create({ name: 'api', path: fixture.dir('group', 'api'), parentId: group.id, pinned: false, tags: [] })

      await service.remove(group.id)

      await expect(service.list()).resolves.toEqual([])
    })

    it('rejects an unknown id', async () => {
      await expect(service.remove('missing')).rejects.toMatchObject({ kind: 'not_found' })
    })
  })
})
