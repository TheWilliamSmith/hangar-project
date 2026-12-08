import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createGitInspector } from '../../../../server/services/git/git-inspector'

describe('createGitInspector', () => {
  let base: string
  const branch = (path: string) => createGitInspector().branch(path)

  async function repository(name: string, head: string): Promise<string> {
    const path = join(base, name)
    await mkdir(join(path, '.git'), { recursive: true })
    await writeFile(join(path, '.git', 'HEAD'), head)
    return path
  }

  beforeAll(async () => {
    base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-git-')))
  })

  afterAll(async () => {
    await rm(base, { recursive: true, force: true })
  })

  it('reads the current branch', async () => {
    await expect(branch(await repository('main', 'ref: refs/heads/main\n'))).resolves.toBe('main')
  })

  it('keeps slashes in branch names', async () => {
    await expect(branch(await repository('feature', 'ref: refs/heads/feat/stack-badges\n'))).resolves.toBe('feat/stack-badges')
  })

  it('shortens a detached commit', async () => {
    await expect(branch(await repository('detached', `${'a1b2c3d'.padEnd(40, '0')}\n`))).resolves.toBe('a1b2c3d')
  })

  it('ignores unexpected content', async () => {
    await expect(branch(await repository('garbage', 'not a ref'))).resolves.toBeNull()
  })

  it('ignores oversized HEAD files', async () => {
    await expect(branch(await repository('large', `ref: refs/heads/${'x'.repeat(600)}`))).resolves.toBeNull()
  })

  it('returns null outside a repository', async () => {
    const path = join(base, 'plain')
    await mkdir(path)

    await expect(branch(path)).resolves.toBeNull()
  })

  it('ignores a .git file such as a worktree link', async () => {
    const path = join(base, 'worktree')
    await mkdir(path)
    await writeFile(join(path, '.git'), 'gitdir: /elsewhere')

    await expect(branch(path)).resolves.toBeNull()
  })

  it('does not follow a symbolic link to another repository', async () => {
    const target = await repository('target', 'ref: refs/heads/secret\n')
    const path = join(base, 'linked')
    await mkdir(path)
    await symlink(join(target, '.git'), join(path, '.git'))

    await expect(branch(path)).resolves.toBeNull()
  })

  it('reads the remote repository from the git config', async () => {
    const path = await repository('remote', 'ref: refs/heads/main\n')
    await writeFile(join(path, '.git', 'config'), '[remote "origin"]\n\turl = git@github.com:me/hangar.git\n')

    await expect(createGitInspector().remote(path)).resolves.toEqual({ provider: 'github', url: 'https://github.com/me/hangar' })
  })

  it('returns no remote without a git config', async () => {
    await expect(createGitInspector().remote(await repository('no-config', 'ref: refs/heads/main\n'))).resolves.toBeNull()
  })

  describe('details', () => {
    const details = (path: string) => createGitInspector().details(path)
    const sha = (char: string) => char.repeat(40)

    it('lists local branches from loose and packed refs without duplicates', async () => {
      const path = await repository('branches', 'ref: refs/heads/main\n')
      await mkdir(join(path, '.git', 'refs', 'heads', 'feat'), { recursive: true })
      await writeFile(join(path, '.git', 'refs', 'heads', 'main'), sha('a'))
      await writeFile(join(path, '.git', 'refs', 'heads', 'feat', 'cards'), sha('b'))
      await writeFile(join(path, '.git', 'packed-refs'), `# pack-refs with: peeled\n${sha('c')} refs/heads/develop\n${sha('a')} refs/heads/main\n${sha('d')} refs/tags/v1\n`)

      await expect(details(path)).resolves.toEqual({ branches: ['develop', 'feat/cards', 'main'], branchCount: 3, lastActivity: null })
    })

    it('drops packed branch names with control characters', async () => {
      const path = await repository('unsafe-branches', 'ref: refs/heads/main\n')
      await writeFile(join(path, '.git', 'packed-refs'), `${sha('a')} refs/heads/main\n${sha('b')} refs/heads/evil\u001b[31m\n${sha('c')} refs/heads/bell\u0007\n`)

      await expect(details(path)).resolves.toMatchObject({ branches: ['main'], branchCount: 1 })
    })

    it('reads the last reflog entry without the author', async () => {
      const path = await repository('activity', 'ref: refs/heads/main\n')
      await mkdir(join(path, '.git', 'logs'), { recursive: true })
      await writeFile(join(path, '.git', 'logs', 'HEAD'), [
        `${sha('0')} ${sha('a')} Dev <dev@example.com> 1764583200 +0100\tcommit (initial): init`,
        `${sha('a')} ${sha('b')} Dev <dev@example.com> 1764669600 +0100\tcommit: add cards`,
        '',
      ].join('\n'))

      await expect(details(path)).resolves.toMatchObject({
        lastActivity: { message: 'commit: add cards', date: new Date(1764669600 * 1000).toISOString() },
      })
    })

    it('ignores a malformed reflog', async () => {
      const path = await repository('bad-reflog', 'ref: refs/heads/main\n')
      await mkdir(join(path, '.git', 'logs'), { recursive: true })
      await writeFile(join(path, '.git', 'logs', 'HEAD'), 'garbage')

      await expect(details(path)).resolves.toMatchObject({ lastActivity: null })
    })

    it('does not follow a symbolic link inside the git folder', async () => {
      const target = await repository('refs-target', 'ref: refs/heads/main\n')
      await mkdir(join(target, '.git', 'refs', 'heads'), { recursive: true })
      await writeFile(join(target, '.git', 'refs', 'heads', 'secret'), sha('e'))
      const path = await repository('refs-link', 'ref: refs/heads/main\n')
      await symlink(join(target, '.git', 'refs'), join(path, '.git', 'refs'))

      await expect(details(path)).resolves.toMatchObject({ branches: [], branchCount: 0 })
    })

    it('returns null outside a repository', async () => {
      const path = join(base, 'no-git')
      await mkdir(path)

      await expect(details(path)).resolves.toBeNull()
    })
  })
})
