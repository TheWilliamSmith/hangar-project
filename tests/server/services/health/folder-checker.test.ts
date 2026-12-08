import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createFolderChecker } from '../../../../server/services/health/folder-checker'
import { createPathValidator } from '../../../../server/services/security/path-validator'
import type { ProjectRecord } from '../../../../server/types/project'
import { createProjectsRoot, type ProjectsRootFixture } from '../../../helpers/projects-root'

function record(id: string, path: string): ProjectRecord {
  const date = new Date('2026-01-01T00:00:00Z')
  return { id, name: id, path, parentId: null, pinned: false, hideChanges: false, tags: '', links: '', runCommands: '', notes: '', notesUpdatedAt: null, archivedAt: null, lastOpenedAt: null, createdAt: date, updatedAt: date }
}

describe('createFolderChecker', () => {
  let fixture: ProjectsRootFixture

  beforeAll(async () => {
    fixture = await createProjectsRoot()
  })

  afterAll(async () => {
    await fixture.dispose()
  })

  function check(records: ProjectRecord[]) {
    return createFolderChecker({ findAll: async () => records }, createPathValidator(fixture.root)).check()
  }

  it('reports every project folder by id', async () => {
    await expect(check([
      record('hangar', fixture.dir('hangar')),
      record('api', fixture.dir('group', 'api')),
      record('gone', fixture.dir('deleted')),
      record('file', fixture.dir('notes.txt')),
      record('escape', fixture.dir('escape')),
    ])).resolves.toEqual({
      hangar: 'available',
      api: 'available',
      gone: 'missing',
      file: 'invalid',
      escape: 'invalid',
    })
  })

  it('reports a folder outside the projects root as invalid', async () => {
    await expect(check([record('outside', fixture.outside)])).resolves.toEqual({ outside: 'invalid' })
  })

  it('returns nothing when there is no project', async () => {
    await expect(check([])).resolves.toEqual({})
  })
})
