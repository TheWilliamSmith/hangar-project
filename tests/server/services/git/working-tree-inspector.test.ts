import { add, commit, init, remove, setConfig, writeRef } from 'isomorphic-git'
import * as fs from 'node:fs'
import { mkdir, mkdtemp, readdir, realpath, rm, stat, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createWorkingTreeInspector, toChangedFile, withoutCaseTwins } from '../../../../server/services/git/working-tree-inspector'

const author = { name: 'Dev', email: 'dev@example.com', timestamp: 1764583200, timezoneOffset: 0 }

describe('toChangedFile', () => {
  it.each([
    [[1, 1, 1], null],
    [[0, 2, 0], { status: 'untracked', staged: false }],
    [[0, 2, 2], { status: 'added', staged: true }],
    [[0, 2, 3], { status: 'added', staged: true }],
    [[1, 2, 1], { status: 'modified', staged: false }],
    [[1, 2, 2], { status: 'modified', staged: true }],
    [[1, 2, 3], { status: 'modified', staged: true }],
    [[1, 0, 1], { status: 'deleted', staged: false }],
    [[1, 0, 0], { status: 'deleted', staged: true }],
    [[1, 1, 0], { status: 'deleted', staged: true }],
  ])('maps the status row %j', (row, expected) => {
    const result = toChangedFile(['a.ts', ...row] as [string, number, number, number])

    expect(result).toEqual(expected ? { path: 'a.ts', ...expected } : null)
  })
})

describe('withoutCaseTwins', () => {
  it('drops an untracked file and an unstaged deletion that only differ by case', () => {
    expect(withoutCaseTwins([
      { path: 'Customer/View/a.xml', status: 'untracked', staged: false },
      { path: 'Customer/view/a.xml', status: 'deleted', staged: false },
      { path: 'Customer/view/b.xml', status: 'deleted', staged: true },
      { path: 'Customer/View/B.xml', status: 'untracked', staged: false },
      { path: 'Customer/view/c.xml', status: 'modified', staged: false },
    ])).toEqual([
      { path: 'Customer/view/b.xml', status: 'deleted', staged: true },
      { path: 'Customer/View/B.xml', status: 'untracked', staged: false },
      { path: 'Customer/view/c.xml', status: 'modified', staged: false },
    ])
  })
})

describe('createWorkingTreeInspector', () => {
  let base: string
  const inspect = (path: string) => createWorkingTreeInspector().inspect(path)

  async function repository(name: string): Promise<{ dir: string, commitFile: (file: string, content: string, message: string) => Promise<string> }> {
    const dir = join(base, name)
    await mkdir(dir)
    await init({ fs, dir, defaultBranch: 'main' })
    return {
      dir,
      async commitFile(file, content, message) {
        await writeFile(join(dir, file), content)
        await add({ fs, dir, filepath: file })
        return commit({ fs, dir, message, author: { ...author, timestamp: author.timestamp + message.length } })
      },
    }
  }

  async function snapshot(dir: string): Promise<Record<string, number>> {
    const entries = await readdir(join(dir, '.git'), { recursive: true })
    const stats = await Promise.all(entries.map(entry => stat(join(dir, '.git', entry))))
    return Object.fromEntries(entries.map((entry, index) => [entry, stats[index]?.mtimeMs ?? 0]))
  }

  beforeAll(async () => {
    base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-tree-')))
  })

  afterAll(async () => {
    await rm(base, { recursive: true, force: true })
  })

  it('lists uncommitted files and unpushed commits against the upstream', async () => {
    const repo = await repository('work')
    await writeFile(join(repo.dir, '.gitignore'), 'node_modules\n')
    const pushed = await repo.commitFile('readme.md', 'hello', 'init')
    await repo.commitFile('old.ts', 'old', 'add old')
    await repo.commitFile('app.ts', 'v1', 'feat: app')
    await writeRef({ fs, dir: repo.dir, ref: 'refs/remotes/origin/main', value: pushed })
    await setConfig({ fs, dir: repo.dir, path: 'branch.main.remote', value: 'origin' })
    await setConfig({ fs, dir: repo.dir, path: 'branch.main.merge', value: 'refs/heads/main' })
    await writeFile(join(repo.dir, 'app.ts'), 'v2')
    await writeFile(join(repo.dir, 'new.ts'), 'new')
    await writeFile(join(repo.dir, 'staged.ts'), 'staged')
    await add({ fs, dir: repo.dir, filepath: 'staged.ts' })
    await remove({ fs, dir: repo.dir, filepath: 'old.ts' })
    await rm(join(repo.dir, 'old.ts'))
    await mkdir(join(repo.dir, 'node_modules'))
    await writeFile(join(repo.dir, 'node_modules', 'dep.js'), 'ignored')

    const changes = await inspect(repo.dir)

    expect(changes).toMatchObject({ branch: 'main', upstream: 'origin/main', fileCount: 5, unpushedCount: 2, behind: 0 })
    expect(changes?.files).toEqual(expect.arrayContaining([
      { path: '.gitignore', status: 'untracked', staged: false },
      { path: 'app.ts', status: 'modified', staged: false },
      { path: 'new.ts', status: 'untracked', staged: false },
      { path: 'staged.ts', status: 'added', staged: true },
      { path: 'old.ts', status: 'deleted', staged: true },
    ]))
    expect(changes?.unpushed.map(item => item.message)).toEqual(['feat: app', 'add old'])
    expect(changes?.unpushed[0]?.oid).toHaveLength(7)
  })

  it('counts commits behind the upstream', async () => {
    const repo = await repository('behind')
    const local = await repo.commitFile('a.ts', 'a', 'one')
    const remote = await repo.commitFile('b.ts', 'b', 'two')
    await writeRef({ fs, dir: repo.dir, ref: 'refs/remotes/origin/main', value: remote })
    await writeRef({ fs, dir: repo.dir, ref: 'refs/heads/main', value: local, force: true })
    await remove({ fs, dir: repo.dir, filepath: 'b.ts' })
    await rm(join(repo.dir, 'b.ts'))

    await expect(inspect(repo.dir)).resolves.toMatchObject({ upstream: 'origin/main', unpushedCount: 0, behind: 1, fileCount: 0 })
  })

  it('compares a branch that was never pushed with the default remote branch', async () => {
    const repo = await repository('feature')
    const main = await repo.commitFile('a.ts', 'a', 'base')
    await writeRef({ fs, dir: repo.dir, ref: 'refs/remotes/origin/main', value: main })
    await writeRef({ fs, dir: repo.dir, ref: 'refs/heads/feat', value: main })
    await writeRef({ fs, dir: repo.dir, ref: 'HEAD', value: 'refs/heads/feat', symbolic: true, force: true })
    await repo.commitFile('b.ts', 'b', 'feat: wip')

    await expect(inspect(repo.dir)).resolves.toMatchObject({ branch: 'feat', upstream: null, unpushedCount: 1, behind: 0 })
  })

  it('reports nothing pending for a local repository without remote', async () => {
    const repo = await repository('local')
    await repo.commitFile('a.ts', 'a', 'init')

    await expect(inspect(repo.dir)).resolves.toMatchObject({ upstream: null, fileCount: 0, unpushedCount: 0 })
  })

  it('never writes to the repository', async () => {
    const repo = await repository('untouched')
    await repo.commitFile('a.ts', 'a', 'init')
    await writeFile(join(repo.dir, 'a.ts'), 'changed later')
    const before = await snapshot(repo.dir)

    await inspect(repo.dir)

    expect(await snapshot(repo.dir)).toEqual(before)
  })

  it('returns null outside a repository or when .git is a link', async () => {
    const plain = join(base, 'plain')
    await mkdir(plain)
    const target = await repository('target')
    const linked = join(base, 'linked')
    await mkdir(linked)
    await symlink(join(target.dir, '.git'), join(linked, '.git'))

    await expect(inspect(plain)).resolves.toBeNull()
    await expect(inspect(linked)).resolves.toBeNull()
  })
})
