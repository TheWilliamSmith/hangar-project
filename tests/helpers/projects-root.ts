import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export interface ProjectsRootFixture {
  root: string
  outside: string
  dir(...segments: string[]): string
  dispose(): Promise<void>
}

export async function createProjectsRoot(): Promise<ProjectsRootFixture> {
  const base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-root-')))
  const root = join(base, 'dev')
  const outside = join(base, 'outside')
  await mkdir(join(root, 'hangar'), { recursive: true })
  await mkdir(join(root, 'group', 'api'), { recursive: true })
  await mkdir(join(root, 'group', 'web', 'packages', 'ui'), { recursive: true })
  await mkdir(join(root, 'other'), { recursive: true })
  await mkdir(outside, { recursive: true })
  await writeFile(join(root, 'notes.txt'), '')
  await symlink(outside, join(root, 'escape'))
  await symlink(join(root, 'hangar'), join(root, 'alias'))
  return {
    root,
    outside,
    dir: (...segments) => join(root, ...segments),
    dispose: () => rm(base, { recursive: true, force: true }),
  }
}
