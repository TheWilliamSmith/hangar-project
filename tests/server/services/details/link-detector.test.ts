import { describe, expect, it } from 'vitest'
import { detectLinks } from '../../../../server/services/details/link-detector'
import type { PackageManifest } from '../../../../shared/types/details'

const manifest: PackageManifest = {
  name: 'app',
  version: null,
  description: null,
  packageManager: null,
  node: null,
  volta: null,
  homepage: null,
  bugs: null,
  scripts: [],
  dependencies: 0,
  devDependencies: 0,
}

const github = { provider: 'github' as const, url: 'https://github.com/me/app' }

describe('detectLinks', () => {
  it('derives the GitHub pages, with Actions only when workflows exist', () => {
    expect(detectLinks(github, null, ['github-actions'])).toEqual([
      { label: 'Repository', url: 'https://github.com/me/app', icon: 'github' },
      { label: 'Pull requests', url: 'https://github.com/me/app/pulls', icon: 'git-branch' },
      { label: 'Issues', url: 'https://github.com/me/app/issues', icon: 'bug' },
      { label: 'Actions', url: 'https://github.com/me/app/actions', icon: 'githubactions' },
    ])
    expect(detectLinks(github, null, []).map(link => link.label)).toEqual(['Repository', 'Pull requests', 'Issues'])
  })

  it('derives the GitLab pages, with Pipelines only when a CI file exists', () => {
    const gitlab = { provider: 'gitlab' as const, url: 'https://gitlab.acme.io/team/app' }

    expect(detectLinks(gitlab, null, ['gitlab-ci']).map(link => link.url)).toEqual([
      'https://gitlab.acme.io/team/app',
      'https://gitlab.acme.io/team/app/-/merge_requests',
      'https://gitlab.acme.io/team/app/-/issues',
      'https://gitlab.acme.io/team/app/-/pipelines',
    ])
  })

  it('links only the repository of an unknown host', () => {
    expect(detectLinks({ provider: 'other', url: 'https://git.acme.io/team/app' }, null, [])).toEqual([
      { label: 'Repository', url: 'https://git.acme.io/team/app', icon: 'git-branch' },
    ])
  })

  it('adds the package homepage and issue tracker, without duplicates', () => {
    const links = detectLinks(github, { ...manifest, homepage: 'https://github.com/me/app#readme', bugs: 'https://github.com/me/app/issues/' }, [])

    expect(links.map(link => link.label)).toEqual(['Repository', 'Pull requests', 'Issues'])
    expect(detectLinks(null, { ...manifest, homepage: 'https://app.example.com/', bugs: 'https://tracker.example.com/' }, [])).toEqual([
      { label: 'Homepage', url: 'https://app.example.com/', icon: 'globe' },
      { label: 'Issues', url: 'https://tracker.example.com/', icon: 'bug' },
    ])
  })

  it('finds nothing without remote or manifest', () => {
    expect(detectLinks(null, null, [])).toEqual([])
  })
})
