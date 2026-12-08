import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createStackDetector } from '../../../../server/services/project/stack-detector'

describe('createStackDetector', () => {
  let base: string

  async function project(name: string, files: string[], directories: string[] = []): Promise<string> {
    const path = join(base, name)
    await mkdir(path, { recursive: true })
    for (const directory of directories) {
      await mkdir(join(path, directory), { recursive: true })
    }
    for (const file of files) {
      await writeFile(join(path, file), '')
    }
    return path
  }

  beforeAll(async () => {
    base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-stack-')))
  })

  afterAll(async () => {
    await rm(base, { recursive: true, force: true })
  })

  const detect = (path: string) => createStackDetector().detect(path)

  it('detects a Nuxt application in Docker', async () => {
    const path = await project('hangar', ['package.json', 'pnpm-lock.yaml', 'nuxt.config.ts', 'tsconfig.json', 'Dockerfile', 'compose.yaml', 'prisma.config.ts'], ['prisma'])

    await expect(detect(path)).resolves.toEqual(['nuxt', 'node', 'typescript', 'prisma', 'pnpm', 'docker'])
  })

  it.each([
    ['next', ['next.config.mjs', 'package.json'], ['next', 'node']],
    ['nest', ['nest-cli.json', 'package.json', 'tsconfig.build.json'], ['nestjs', 'node', 'typescript']],
    ['vite', ['vite.config.ts', 'tailwind.config.js', 'bun.lock'], ['vite', 'bun', 'tailwind']],
    ['laravel', ['artisan', 'composer.json'], ['laravel', 'php']],
    ['symfony', ['symfony.lock', 'composer.json', 'docker-compose.yml'], ['symfony', 'php', 'docker']],
    ['python', ['pyproject.toml', 'requirements-dev.txt'], ['python']],
    ['go', ['go.mod'], ['go']],
    ['rust', ['Cargo.toml'], ['rust']],
    ['ruby', ['Gemfile'], ['ruby']],
    ['java', ['build.gradle.kts'], ['java']],
    ['dotnet', ['App.sln'], ['dotnet']],
    ['infra', ['main.tf', 'Chart.yaml', 'ansible.cfg', 'Dockerfile.prod'], ['docker', 'terraform', 'helm', 'ansible']],
    ['deno', ['deno.jsonc'], ['deno']],
    ['yarn', ['package.json', 'yarn.lock', '.yarnrc.yml'], ['node', 'yarn']],
    ['npm', ['package.json', 'package-lock.json'], ['node', 'npm']],
  ])('detects the %s stack', async (name, files, expected) => {
    await expect(detect(await project(name, files))).resolves.toEqual(expected)
  })

  it('ignores directories named like marker files', async () => {
    const path = await project('folders', [], ['package.json', 'Dockerfile'])

    await expect(detect(path)).resolves.toEqual([])
  })

  it('ignores files in sub-folders', async () => {
    const path = await project('nested', [], ['apps/web'])
    await writeFile(join(path, 'apps', 'web', 'package.json'), '')

    await expect(detect(path)).resolves.toEqual([])
  })

  it('ignores symbolic links', async () => {
    const path = await project('linked', [])
    await writeFile(join(base, 'outside-package.json'), '')
    await symlink(join(base, 'outside-package.json'), join(path, 'package.json'))

    await expect(detect(path)).resolves.toEqual([])
  })

  it('returns nothing for a missing folder', async () => {
    await expect(detect(join(base, 'missing'))).resolves.toEqual([])
  })
})
