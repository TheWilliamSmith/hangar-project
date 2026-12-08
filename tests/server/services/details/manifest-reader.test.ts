import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createManifestReader } from '../../../../server/services/details/manifest-reader'

describe('createManifestReader', () => {
  let base: string
  const read = (path: string) => createManifestReader().read(path)

  async function folder(name: string, manifest?: string): Promise<string> {
    const path = join(base, name)
    await mkdir(path)
    if (manifest !== undefined) {
      await writeFile(join(path, 'package.json'), manifest)
    }
    return path
  }

  beforeAll(async () => {
    base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-manifest-')))
  })

  afterAll(async () => {
    await rm(base, { recursive: true, force: true })
  })

  it('summarizes the package manifest', async () => {
    const path = await folder('app', JSON.stringify({
      name: 'app',
      version: '2.1.0',
      description: '  A demo app  ',
      packageManager: 'pnpm@10.0.0',
      engines: { node: '>=24' },
      volta: { node: '24.1.0' },
      scripts: { dev: 'nuxt dev', test: 'vitest', broken: 42 },
      dependencies: { nuxt: '^4.0.0', vue: '^3.5.0' },
      devDependencies: { vitest: '^4.0.0' },
    }))

    await expect(read(path)).resolves.toEqual({
      name: 'app',
      version: '2.1.0',
      description: 'A demo app',
      packageManager: 'pnpm@10.0.0',
      node: '>=24',
      volta: '24.1.0',
      homepage: null,
      bugs: null,
      scripts: [{ name: 'dev', command: 'nuxt dev' }, { name: 'test', command: 'vitest' }],
      dependencies: 2,
      devDependencies: 1,
    })
  })

  it('ignores fields with unexpected types', async () => {
    const path = await folder('odd', JSON.stringify({ name: 12, engines: 'node', volta: 'node', scripts: [], dependencies: 'none' }))

    await expect(read(path)).resolves.toEqual({
      name: null,
      version: null,
      description: null,
      packageManager: null,
      node: null,
      volta: null,
      homepage: null,
      bugs: null,
      scripts: [],
      dependencies: 0,
      devDependencies: 0,
    })
  })

  it('keeps the homepage and issue tracker only when they are web URLs', async () => {
    const valid = await folder('urls', JSON.stringify({ homepage: ' https://Example.com/docs ', bugs: { url: 'https://github.com/me/app/issues' } }))
    const plain = await folder('bugs-string', JSON.stringify({ bugs: 'https://tracker.example.com' }))
    const unsafe = await folder('unsafe', JSON.stringify({ homepage: 'javascript:alert(1)', bugs: { url: 'file:///etc/passwd' } }))

    await expect(read(valid)).resolves.toMatchObject({ homepage: 'https://example.com/docs', bugs: 'https://github.com/me/app/issues' })
    await expect(read(plain)).resolves.toMatchObject({ bugs: 'https://tracker.example.com/' })
    await expect(read(unsafe)).resolves.toMatchObject({ homepage: null, bugs: null })
  })

  it('caps long values', async () => {
    const path = await folder('long', JSON.stringify({ description: 'x'.repeat(500), scripts: { build: 'y'.repeat(500) } }))
    const manifest = await read(path)

    expect(manifest?.description).toHaveLength(200)
    expect(manifest?.scripts[0]?.command).toHaveLength(160)
  })

  it.each([
    ['without a manifest', undefined],
    ['with invalid JSON', '{ nope'],
    ['with a JSON array', '[]'],
  ])('returns null %s', async (_, manifest) => {
    await expect(read(await folder(`none-${String(manifest)}`, manifest))).resolves.toBeNull()
  })

  it('ignores oversized manifests', async () => {
    const path = await folder('huge', JSON.stringify({ name: 'huge', description: 'x'.repeat(300 * 1024) }))

    await expect(read(path)).resolves.toBeNull()
  })

  it('does not follow a symbolic link', async () => {
    const target = await folder('target', JSON.stringify({ name: 'secret' }))
    const path = await folder('linked')
    await symlink(join(target, 'package.json'), join(path, 'package.json'))

    await expect(read(path)).resolves.toBeNull()
  })
})
