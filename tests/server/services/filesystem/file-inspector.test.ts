import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createFileInspector } from '../../../../server/services/filesystem/file-inspector'

describe('createFileInspector', () => {
  let base: string
  const inspect = (path: string) => createFileInspector().inspect(path)

  async function folder(name: string, files: string[] = [], directories: string[] = []): Promise<string> {
    const path = join(base, name)
    await mkdir(path)
    await Promise.all(directories.map(directory => mkdir(join(path, directory), { recursive: true })))
    await Promise.all(files.map(file => writeFile(join(path, file), '')))
    return path
  }

  beforeAll(async () => {
    base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-files-')))
  })

  afterAll(async () => {
    await rm(base, { recursive: true, force: true })
  })

  it('lists the notable files in canonical order', async () => {
    const path = await folder(
      'full',
      ['README.md', 'LICENSE', 'CHANGELOG.md', 'CONTRIBUTING.md', '.env.example', '.editorconfig', 'Makefile', 'justfile', '.gitlab-ci.yml'],
      ['.github/workflows', 'tests'],
    )

    await expect(inspect(path)).resolves.toEqual([
      'readme',
      'license',
      'changelog',
      'contributing',
      'env-example',
      'editorconfig',
      'makefile',
      'task-runner',
      'tests',
      'github-actions',
      'gitlab-ci',
    ])
  })

  it('detects tests from a runner config', async () => {
    await expect(inspect(await folder('vitest', ['vitest.config.ts']))).resolves.toEqual(['tests'])
  })

  it('ignores a .github folder without workflows', async () => {
    await expect(inspect(await folder('github', [], ['.github']))).resolves.toEqual([])
  })

  it('does not follow a symbolic link to a workflows folder', async () => {
    const target = await folder('workflows-target', [], ['workflows'])
    const path = await folder('workflows-link', [], ['.github'])
    await symlink(join(target, 'workflows'), join(path, '.github', 'workflows'))

    await expect(inspect(path)).resolves.toEqual([])
  })

  it('returns nothing for an unreadable folder', async () => {
    await expect(inspect(join(base, 'missing'))).resolves.toEqual([])
  })
})
