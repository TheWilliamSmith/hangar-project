import { describe, expect, it } from 'vitest'
import { remoteUrlFromConfig, toRemoteRepository } from '../../../../server/services/git/git-remote'

describe('remoteUrlFromConfig', () => {
  it('prefers the origin remote', () => {
    const config = [
      '[core]',
      '\turl = https://ignored.example.com/a/b',
      '[remote "upstream"]',
      '\turl = git@github.com:upstream/repo.git',
      '[remote "origin"]',
      '\turl = git@github.com:me/repo.git',
      '\tfetch = +refs/heads/*:refs/remotes/origin/*',
    ].join('\n')

    expect(remoteUrlFromConfig(config)).toBe('git@github.com:me/repo.git')
  })

  it('falls back to the first remote', () => {
    expect(remoteUrlFromConfig('[remote "upstream"]\n  url = https://gitlab.com/a/b.git\n')).toBe('https://gitlab.com/a/b.git')
  })

  it('returns null without any remote', () => {
    expect(remoteUrlFromConfig('[core]\n\tbare = false\n')).toBeNull()
  })
})

describe('toRemoteRepository', () => {
  it.each([
    ['git@github.com:me/hangar.git', 'github', 'https://github.com/me/hangar'],
    ['https://github.com/me/hangar.git', 'github', 'https://github.com/me/hangar'],
    ['ssh://git@gitlab.example.com:2222/group/sub/repo.git', 'gitlab', 'https://gitlab.example.com/group/sub/repo'],
    ['https://gitlab.com/group/sub/repo', 'gitlab', 'https://gitlab.com/group/sub/repo'],
    ['git@bitbucket.org:team/repo.git', 'bitbucket', 'https://bitbucket.org/team/repo'],
    ['https://git.example.com:8443/team/repo.git', 'other', 'https://git.example.com:8443/team/repo'],
    ['git@GitHub.com:Me/Hangar.git', 'github', 'https://github.com/Me/Hangar'],
  ])('turns %s into a %s web link', (remote, provider, url) => {
    expect(toRemoteRepository(remote)).toEqual({ provider, url })
  })

  it('never keeps credentials from the remote URL', () => {
    expect(toRemoteRepository('https://me:ghp_secret@github.com/me/hangar.git')).toEqual({ provider: 'github', url: 'https://github.com/me/hangar' })
  })

  it.each([
    '/srv/git/hangar.git',
    'file:///srv/git/hangar.git',
    'https://github.com/only-owner',
    'https://github.com/me/<script>',
    'git@github.com:me/../../etc.git',
    'javascript:alert(1)//github.com/a/b',
    'https://exa mple.com/a/b',
  ])('rejects %s', (remote) => {
    expect(toRemoteRepository(remote)).toBeNull()
  })
})
