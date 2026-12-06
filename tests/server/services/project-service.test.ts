import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createProjectRepository } from '../../../server/repositories/project-repository'
import { createPathValidator } from '../../../server/services/path-validator'
import { createProjectService } from '../../../server/services/project-service'
import type { ProjectService } from '../../../server/types/project'
import { createTestDatabase, type TestDatabase } from '../../helpers/database'
import { createProjectsRoot, type ProjectsRootFixture } from '../../helpers/projects-root'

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

    it('rejects nested groups', async () => {
      const group = await createGroup()
      const api = await service.create({ name: 'api', path: fixture.dir('group', 'api'), parentId: group.id, pinned: false, tags: [] })

      await expect(
        service.create({ name: 'web', path: fixture.dir('group', 'web'), parentId: api.id, pinned: false, tags: [] }),
      ).rejects.toMatchObject({ kind: 'invalid_parent', message: 'Groups cannot be nested' })
    })
  })

  describe('list', () => {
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

      expect(updated).toMatchObject({ name: 'Hangar', path: fixture.dir('hangar'), pinned: true, tags: ['nuxt'] })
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

    it('rejects moving a group with children into another group', async () => {
      const group = await createGroup()
      await service.create({ name: 'api', path: fixture.dir('group', 'api'), parentId: group.id, pinned: false, tags: [] })
      const other = await service.create({ name: 'other', path: fixture.dir('other'), parentId: null, pinned: false, tags: [] })

      await expect(service.update(group.id, { parentId: other.id })).rejects.toMatchObject({ kind: 'invalid_parent' })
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
