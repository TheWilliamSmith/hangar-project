import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { cleanVersion, createNodeVersionReader, firstVersionLine, manifestNodeHints, toolVersionsNode } from '../../../../server/services/details/node-version-reader'
import type { PackageManifest } from '../../../../shared/types/details'

describe('version parsing', () => {
  it('reads the first meaningful line of .nvmrc and .node-version', () => {
    expect(firstVersionLine('# pinned\n\nv24.1.0\n')).toBe('v24.1.0')
    expect(firstVersionLine('lts/iron # current LTS')).toBe('lts/iron')
    expect(firstVersionLine('\n\n')).toBeNull()
  })

  it('reads the node line of .tool-versions', () => {
    expect(toolVersionsNode('python 3.12.1\nnodejs 22.11.0 20.0.0\n')).toBe('22.11.0')
    expect(toolVersionsNode('node 24')).toBe('24')
    expect(toolVersionsNode('python 3.12.1')).toBeNull()
  })

  it('accepts versions and ranges but nothing else', () => {
    expect(cleanVersion('>=20 <23')).toBe('>=20 <23')
    expect(cleanVersion('^22.0.0 || ^24.0.0')).toBe('^22.0.0 || ^24.0.0')
    expect(cleanVersion('lts/*')).toBe('lts/*')
    expect(cleanVersion('22.x')).toBe('22.x')
    expect(cleanVersion('<script>')).toBeNull()
    expect(cleanVersion('24; rm -rf ~')).toBeNull()
    expect(cleanVersion('$(rm -rf ~)')).toBeNull()
    expect(cleanVersion('x'.repeat(61))).toBeNull()
    expect(cleanVersion(null)).toBeNull()
  })
})

describe('manifestNodeHints', () => {
  it('reads volta and engines from package.json', () => {
    const manifest = { volta: '24.1.0', node: '>=24' } as PackageManifest

    expect(manifestNodeHints(manifest)).toEqual([{ source: 'volta', version: '24.1.0' }, { source: 'engines', version: '>=24' }])
    expect(manifestNodeHints(null)).toEqual([])
  })
})

describe('createNodeVersionReader', () => {
  let base: string
  const read = (path: string) => createNodeVersionReader().read(path)

  beforeAll(async () => {
    base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-node-')))
    await writeFile(join(base, 'elsewhere'), '18')
  })

  afterAll(async () => {
    await rm(base, { recursive: true, force: true })
  })

  it('reads every version file in a fixed order', async () => {
    const path = join(base, 'all')
    await mkdir(path)
    await writeFile(join(path, '.tool-versions'), 'nodejs 24.1.0')
    await writeFile(join(path, '.nvmrc'), '24\n')
    await writeFile(join(path, '.node-version'), 'v24.1.0')

    await expect(read(path)).resolves.toEqual([
      { source: '.nvmrc', version: '24' },
      { source: '.node-version', version: 'v24.1.0' },
      { source: '.tool-versions', version: '24.1.0' },
    ])
  })

  it('skips symlinks and missing files', async () => {
    const path = join(base, 'linked')
    await mkdir(path)
    await symlink(join(base, 'elsewhere'), join(path, '.nvmrc'))

    await expect(read(path)).resolves.toEqual([])
  })
})
