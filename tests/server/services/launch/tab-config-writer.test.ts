import { lstat, mkdir, mkdtemp, readdir, readFile, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createTabConfigWriter } from '../../../../server/services/launch/tab-config-writer'

describe('createTabConfigWriter', () => {
  let base: string
  let folder: string

  beforeAll(async () => {
    base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-warp-')))
    folder = join(base, 'tab_configs')
    await mkdir(folder)
  })

  afterAll(async () => {
    await rm(base, { recursive: true, force: true })
  })

  it('writes a private file and replaces it on the next run', async () => {
    const writer = createTabConfigWriter(folder)

    await writer.write('hangar_abc', 'name = "one"\n')
    await writer.write('hangar_abc', 'name = "two"\n')

    await expect(readFile(join(folder, 'hangar_abc.toml'), 'utf8')).resolves.toBe('name = "two"\n')
    expect((await lstat(join(folder, 'hangar_abc.toml'))).mode & 0o777).toBe(0o600)
    expect((await readdir(folder)).filter(name => name.endsWith('.tmp'))).toEqual([])
  })

  it.each(['../hangar_abc', 'hangar_ABC', 'my_tab_config', 'hangar_a/b', 'hangar_'])('refuses the name %s', async (stem) => {
    await expect(createTabConfigWriter(folder).write(stem, 'x')).rejects.toThrow('Invalid tab config name')
  })

  it('never writes through a symlink planted in the folder', async () => {
    const outside = join(base, 'outside.txt')
    await writeFile(outside, 'keep')
    await symlink(outside, join(folder, 'hangar_link.toml'))

    await expect(createTabConfigWriter(folder).write('hangar_link', 'evil')).rejects.toMatchObject({ kind: 'unavailable' })
    await expect(readFile(outside, 'utf8')).resolves.toBe('keep')
  })

  it.each([
    ['not configured', ''],
    ['missing', '/nonexistent/tab_configs'],
  ])('reports a folder that is %s', async (_, directory) => {
    await expect(createTabConfigWriter(directory).write('hangar_abc', 'x')).rejects.toMatchObject({
      kind: 'unavailable',
      message: expect.stringContaining('WARP_TAB_CONFIGS'),
    })
  })

  it('refuses a folder that is a symlink', async () => {
    const linked = join(base, 'linked')
    await symlink(folder, linked)

    await expect(createTabConfigWriter(linked).write('hangar_abc', 'x')).rejects.toMatchObject({ kind: 'unavailable' })
  })
})
