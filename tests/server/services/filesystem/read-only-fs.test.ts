import { lstat, mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createReadOnlyFs } from '../../../../server/services/filesystem/read-only-fs'

describe('createReadOnlyFs', () => {
  let base: string
  let repository: string

  beforeAll(async () => {
    base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-rofs-')))
    repository = join(base, 'repo')
    await mkdir(repository)
    await writeFile(join(repository, 'file.txt'), 'hello')
    await writeFile(join(base, 'secret.txt'), 'secret')
  })

  afterAll(async () => {
    await rm(base, { recursive: true, force: true })
  })

  it('reads inside the repository', async () => {
    const { promises: fs } = createReadOnlyFs(repository)

    await expect(fs.readFile(join(repository, 'file.txt'), 'utf8')).resolves.toBe('hello')
    await expect(fs.readdir(repository)).resolves.toEqual(expect.arrayContaining(['file.txt']))
  })

  it('refuses paths outside the repository', async () => {
    const { promises: fs } = createReadOnlyFs(repository)

    await expect(fs.readFile(join(base, 'secret.txt'), 'utf8')).rejects.toMatchObject({ code: 'EACCES' })
    await expect(fs.stat(`${repository}-other`)).rejects.toMatchObject({ code: 'EACCES' })
    await expect(fs.readFile()).rejects.toMatchObject({ code: 'EACCES' })
  })

  it('reports the owner and inode recorded in the git index', async () => {
    const { promises: fs } = createReadOnlyFs(repository, { identities: new Map([['file.txt', { ino: 7, uid: 501, gid: 20 }]]) })

    await expect(fs.lstat(join(repository, 'file.txt'))).resolves.toMatchObject({ ino: 7, uid: 501, gid: 20, size: 5 })
    await expect(fs.stat(repository)).resolves.not.toMatchObject({ ino: 7 })
  })

  it('reports exact nanosecond timestamps', async () => {
    const { promises: fs } = createReadOnlyFs(repository)
    const exact = await lstat(join(repository, 'file.txt'), { bigint: true })

    await expect(fs.lstat(join(repository, 'file.txt'))).resolves.toMatchObject({
      mtimeSeconds: Number(exact.mtimeNs / 1_000_000_000n),
      mtimeNanoseconds: Number(exact.mtimeNs % 1_000_000_000n),
      ctimeNanoseconds: Number(exact.ctimeNs % 1_000_000_000n),
    })
    expect((await fs.lstat(join(repository, 'file.txt')) as { isFile: () => boolean }).isFile()).toBe(true)
  })

  it.each(['writeFile', 'mkdir', 'rmdir', 'unlink', 'symlink', 'chmod'] as const)('refuses %s', async (method) => {
    const { promises: fs } = createReadOnlyFs(repository)

    await expect(fs[method]?.(join(repository, 'file.txt'), 'changed')).rejects.toMatchObject({ code: 'EROFS' })
  })
})
