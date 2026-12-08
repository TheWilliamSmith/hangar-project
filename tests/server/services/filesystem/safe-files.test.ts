import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { isRealDirectory, readFileTail, readRegularFile, realSubdirectory } from '../../../../server/services/filesystem/safe-files'

describe('safe files', () => {
  let base: string

  beforeAll(async () => {
    base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-safe-')))
    await mkdir(join(base, 'a', 'b'), { recursive: true })
    await writeFile(join(base, 'file.txt'), 'hello world')
    await symlink(join(base, 'a'), join(base, 'linked-dir'))
    await symlink(join(base, 'file.txt'), join(base, 'linked-file'))
  })

  afterAll(async () => {
    await rm(base, { recursive: true, force: true })
  })

  it('accepts real directories only', async () => {
    await expect(isRealDirectory(join(base, 'a'))).resolves.toBe(true)
    await expect(isRealDirectory(join(base, 'linked-dir'))).resolves.toBe(false)
    await expect(isRealDirectory(join(base, 'missing'))).resolves.toBe(false)
  })

  it('walks real subdirectories only', async () => {
    await expect(realSubdirectory(base, 'a', 'b')).resolves.toBe(join(base, 'a', 'b'))
    await expect(realSubdirectory(base, 'linked-dir', 'b')).resolves.toBeNull()
  })

  it('reads small regular files only', async () => {
    await expect(readRegularFile(join(base, 'file.txt'), 64)).resolves.toBe('hello world')
    await expect(readRegularFile(join(base, 'file.txt'), 4)).resolves.toBeNull()
    await expect(readRegularFile(join(base, 'linked-file'), 64)).resolves.toBeNull()
    await expect(readRegularFile(join(base, 'a'), 64)).resolves.toBeNull()
  })

  it('reads the end of a regular file', async () => {
    await expect(readFileTail(join(base, 'file.txt'), 5)).resolves.toBe('world')
    await expect(readFileTail(join(base, 'file.txt'), 64)).resolves.toBe('hello world')
    await expect(readFileTail(join(base, 'linked-file'), 5)).resolves.toBeNull()
  })
})
