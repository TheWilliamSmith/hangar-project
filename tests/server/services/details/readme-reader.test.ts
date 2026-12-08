import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createReadmeReader, pickReadme } from '../../../../server/services/details/readme-reader'

describe('pickReadme', () => {
  it('prefers a Markdown README', () => {
    expect(pickReadme(['README.txt', 'README', 'readme.md', 'index.ts'])).toBe('readme.md')
    expect(pickReadme(['README.rst', 'README'])).toBe('README')
    expect(pickReadme(['README.rst'])).toBe('README.rst')
  })

  it('ignores files that only look like a README', () => {
    expect(pickReadme(['README.md.bak', 'readme-dev.md', 'README.html', 'docs'])).toBeNull()
  })
})

describe('createReadmeReader', () => {
  let base: string
  const read = (path: string) => createReadmeReader().read(path)

  async function folder(name: string, files: Record<string, string>): Promise<string> {
    const path = join(base, name)
    await mkdir(path)
    for (const [file, content] of Object.entries(files)) {
      await writeFile(join(path, file), content)
    }
    return path
  }

  beforeAll(async () => {
    base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-readme-')))
    await writeFile(join(base, 'secret.md'), '# Secret')
  })

  afterAll(async () => {
    await rm(base, { recursive: true, force: true })
  })

  it('parses the Markdown README', async () => {
    const path = await folder('app', { 'README.md': '# App\n\nHello' })

    await expect(read(path)).resolves.toEqual({
      file: 'README.md',
      blocks: [
        { type: 'heading', depth: 1, children: [{ type: 'text', value: 'App' }] },
        { type: 'paragraph', children: [{ type: 'text', value: 'Hello' }] },
      ],
      truncated: false,
    })
  })

  it('shows a plain text README as it is', async () => {
    const path = await folder('text', { 'README.txt': '# not a heading' })

    await expect(read(path)).resolves.toEqual({ file: 'README.txt', blocks: [{ type: 'code', lang: null, value: '# not a heading' }], truncated: false })
  })

  it('reads only the beginning of a huge README', async () => {
    const path = await folder('huge', { 'README.md': `# Huge\n\n${'word '.repeat(80_000)}` })
    const readme = await read(path)

    expect(readme?.truncated).toBe(true)
    expect(readme?.blocks[0]).toMatchObject({ type: 'heading' })
  })

  it('never follows a README symlink', async () => {
    const path = await folder('linked', {})
    await symlink(join(base, 'secret.md'), join(path, 'README.md'))

    await expect(read(path)).resolves.toBeNull()
  })

  it('returns nothing without a README or a folder', async () => {
    await expect(read(await folder('empty', {}))).resolves.toBeNull()
    await expect(read(join(base, 'nowhere'))).resolves.toBeNull()
  })
})
