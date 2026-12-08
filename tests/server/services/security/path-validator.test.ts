import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createPathValidator, isInside } from '../../../../server/services/security/path-validator'
import type { PathValidator } from '../../../../server/types/project'
import { createProjectsRoot, type ProjectsRootFixture } from '../../../helpers/projects-root'

describe('createPathValidator', () => {
  let fixture: ProjectsRootFixture
  let validator: PathValidator

  beforeAll(async () => {
    fixture = await createProjectsRoot()
    validator = createPathValidator(fixture.root)
  })

  afterAll(async () => {
    await fixture.dispose()
  })

  it('returns the canonical path of a directory inside the root', async () => {
    await expect(validator.resolve(fixture.dir('hangar'))).resolves.toBe(fixture.dir('hangar'))
  })

  it('removes a trailing slash', async () => {
    await expect(validator.resolve(`${fixture.dir('hangar')}/`)).resolves.toBe(fixture.dir('hangar'))
  })

  it('resolves a symlink that stays inside the root to its target', async () => {
    await expect(validator.resolve(fixture.dir('alias'))).resolves.toBe(fixture.dir('hangar'))
  })

  it.each([
    ['a relative path', 'dev/hangar', 'Path must be absolute or start with ~/'],
    ['a home path of another user', '~other/hangar', 'Path must be absolute or start with ~/'],
    ['a ".." segment', '/x/../y', 'Path must not contain ".." segments'],
  ])('rejects %s', async (_, path, message) => {
    await expect(validator.resolve(path)).rejects.toMatchObject({ kind: 'invalid_path', message })
  })

  it('expands ~ to the home folder before checking the path', async () => {
    const home = createPathValidator(fixture.root, fixture.root)

    await expect(home.resolve('~/group/api')).resolves.toBe(fixture.dir('group', 'api'))
    await expect(home.resolve('~/hangar/')).resolves.toBe(fixture.dir('hangar'))
  })

  it('keeps every check on an expanded home path', async () => {
    const home = createPathValidator(fixture.root, fixture.root)

    await expect(home.resolve('~/../outside')).rejects.toMatchObject({ message: 'Path must not contain ".." segments' })
    await expect(home.resolve('~/escape')).rejects.toMatchObject({ message: 'Path must be inside the projects root' })
    await expect(home.resolve('~')).rejects.toMatchObject({ message: 'Path must be inside the projects root' })
  })

  it('refuses ~ when the projects root is not inside a home folder', async () => {
    await expect(validator.resolve('~/hangar')).rejects.toMatchObject({
      kind: 'invalid_path',
      message: 'Hangar cannot tell which folder ~ stands for: use the full path',
    })
  })

  it('rejects a traversal out of the root', async () => {
    await expect(validator.resolve(`${fixture.root}/../outside`)).rejects.toMatchObject({ kind: 'invalid_path' })
  })

  it('rejects a symlink that escapes the root', async () => {
    await expect(validator.resolve(fixture.dir('escape'))).rejects.toMatchObject({
      kind: 'invalid_path',
      message: 'Path must be inside the projects root',
    })
  })

  it('rejects a directory outside the root', async () => {
    await expect(validator.resolve(fixture.outside)).rejects.toMatchObject({
      message: 'Path must be inside the projects root',
    })
  })

  it('rejects the root itself', async () => {
    await expect(validator.resolve(fixture.root)).rejects.toMatchObject({
      message: 'Path must be inside the projects root',
    })
  })

  it('rejects a path that does not exist', async () => {
    await expect(validator.resolve(fixture.dir('missing'))).rejects.toMatchObject({ message: 'Path does not exist' })
  })

  it('rejects a file', async () => {
    await expect(validator.resolve(fixture.dir('notes.txt'))).rejects.toMatchObject({ message: 'Path must be a directory' })
  })

  it('rejects every path when the root is not configured', async () => {
    await expect(createPathValidator('').resolve(fixture.dir('hangar'))).rejects.toMatchObject({
      message: 'Projects root is not available',
    })
  })
})

describe('isInside', () => {
  it.each([
    ['/dev/group/api', '/dev/group', true],
    ['/dev/group', '/dev/group', false],
    ['/dev/group-two', '/dev/group', false],
    ['/dev/group/api', '/dev/group/', true],
  ])('%s inside %s is %s', (path, parent, expected) => {
    expect(isInside(path, parent)).toBe(expected)
  })
})
