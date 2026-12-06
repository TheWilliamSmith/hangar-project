import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

export interface ScanRootFixture {
  root: string
  dir(...segments: string[]): string
  dispose(): Promise<void>
}

const FILES = [
  'solo/.git/HEAD',
  'solo/packages/inner/package.json',
  'misc/node_modules/dependency/package.json',
  'misc/.cache/tool/package.json',
  'misc/notes/readme.md',
  'Library/Caches/app/package.json',
  'group/api/package.json',
  'group/web/.git/HEAD',
  'group/web/package.json',
  'group/docs/readme.md',
  'single/wrapper/only/package.json',
  'mono/package.json',
  'mono/.git/HEAD',
  'mono/packages/ui/package.json',
  'mono/packages/core/package.json',
  'deep/a/b/c/d/package.json',
  'worktree/.git',
  'empty/readme.md',
]

export async function createScanRoot(): Promise<ScanRootFixture> {
  const base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-scan-')))
  const root = join(base, 'dev')
  for (const file of FILES) {
    await mkdir(dirname(join(root, file)), { recursive: true })
    await writeFile(join(root, file), '')
  }
  await mkdir(join(base, 'outside', 'secret'), { recursive: true })
  await writeFile(join(base, 'outside', 'secret', 'package.json'), '')
  await symlink(join(base, 'outside'), join(root, 'link'))
  return {
    root,
    dir: (...segments) => join(root, ...segments),
    dispose: () => rm(base, { recursive: true, force: true }),
  }
}
