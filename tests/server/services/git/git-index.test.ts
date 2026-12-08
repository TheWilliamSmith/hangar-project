import { add, init } from 'isomorphic-git'
import * as fs from 'node:fs'
import { mkdir, mkdtemp, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { readIndexIdentities } from '../../../../server/services/git/git-index'

function entry(path: Buffer, identity: { ino: number, uid: number, gid: number }): Buffer {
  const fixed = Buffer.alloc(62)
  fixed.writeUInt32BE(identity.ino, 20)
  fixed.writeUInt32BE(identity.uid, 28)
  fixed.writeUInt32BE(identity.gid, 32)
  fixed.writeUInt16BE(Math.min(path.length, 0xfff), 60)
  return Buffer.concat([fixed, path])
}

function header(version: number, count: number): Buffer {
  const buffer = Buffer.alloc(12)
  buffer.write('DIRC', 0, 'latin1')
  buffer.writeUInt32BE(version, 4)
  buffer.writeUInt32BE(count, 8)
  return buffer
}

describe('readIndexIdentities', () => {
  let base: string

  beforeAll(async () => {
    base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-index-')))
  })

  afterAll(async () => {
    await rm(base, { recursive: true, force: true })
  })

  it('reads the owner and inode of every entry of a real index', async () => {
    const dir = join(base, 'repo')
    await mkdir(join(dir, 'src'), { recursive: true })
    await init({ fs, dir })
    await writeFile(join(dir, 'readme.md'), 'hello')
    await writeFile(join(dir, 'src', 'app.ts'), 'app')
    await add({ fs, dir, filepath: '.' })
    const file = await stat(join(dir, 'src', 'app.ts'))

    const identities = readIndexIdentities(await readFile(join(dir, '.git', 'index')))

    expect([...identities.keys()]).toEqual(['readme.md', 'src/app.ts'])
    expect(identities.get('src/app.ts')).toEqual({ ino: file.ino % 2 ** 32, uid: file.uid, gid: file.gid })
  })

  it('reads prefix compressed paths of a version 4 index', () => {
    const first = entry(Buffer.concat([Buffer.from([0]), Buffer.from('src/app.ts\0')]), { ino: 1, uid: 501, gid: 20 })
    const second = entry(Buffer.concat([Buffer.from([6]), Buffer.from('lib.ts\0')]), { ino: 2, uid: 501, gid: 20 })

    const identities = readIndexIdentities(Buffer.concat([header(4, 2), first, second]))

    expect([...identities.entries()]).toEqual([
      ['src/app.ts', { ino: 1, uid: 501, gid: 20 }],
      ['src/lib.ts', { ino: 2, uid: 501, gid: 20 }],
    ])
  })

  it('returns nothing for unknown or truncated content', () => {
    expect(readIndexIdentities(Buffer.from('nope'))).toEqual(new Map())
    expect(readIndexIdentities(header(9, 1))).toEqual(new Map())
    expect(readIndexIdentities(header(2, 3))).toEqual(new Map())
  })
})
