import { comparableUrl } from '../../../shared/schemas/links'
import type { PackageManifest, ProjectFile } from '../../../shared/types/details'
import type { RemoteProvider, RemoteRepository } from '../../../shared/types/insight'
import type { LinkIcon, ProjectLink } from '../../../shared/types/links'

interface RemotePage {
  label: string
  path: string
  icon: LinkIcon
  requires?: ProjectFile
}

const REPOSITORY_ICONS: Record<RemoteProvider, LinkIcon> = {
  github: 'github',
  gitlab: 'gitlab',
  bitbucket: 'bitbucket',
  other: 'git-branch',
}

const REMOTE_PAGES: Record<RemoteProvider, RemotePage[]> = {
  github: [
    { label: 'Pull requests', path: '/pulls', icon: 'git-branch' },
    { label: 'Issues', path: '/issues', icon: 'bug' },
    { label: 'Actions', path: '/actions', icon: 'githubactions', requires: 'github-actions' },
  ],
  gitlab: [
    { label: 'Merge requests', path: '/-/merge_requests', icon: 'git-branch' },
    { label: 'Issues', path: '/-/issues', icon: 'bug' },
    { label: 'Pipelines', path: '/-/pipelines', icon: 'activity', requires: 'gitlab-ci' },
  ],
  bitbucket: [
    { label: 'Pull requests', path: '/pull-requests', icon: 'git-branch' },
  ],
  other: [],
}

function remoteLinks(remote: RemoteRepository, files: ProjectFile[]): ProjectLink[] {
  const pages = REMOTE_PAGES[remote.provider].filter(page => !page.requires || files.includes(page.requires))
  return [
    { label: 'Repository', url: remote.url, icon: REPOSITORY_ICONS[remote.provider] },
    ...pages.map(page => ({ label: page.label, url: `${remote.url}${page.path}`, icon: page.icon })),
  ]
}

function manifestLinks(manifest: PackageManifest): ProjectLink[] {
  return [
    ...(manifest.homepage ? [{ label: 'Homepage', url: manifest.homepage, icon: 'globe' as const }] : []),
    ...(manifest.bugs ? [{ label: 'Issues', url: manifest.bugs, icon: 'bug' as const }] : []),
  ]
}

export function detectLinks(remote: RemoteRepository | null, manifest: PackageManifest | null, files: ProjectFile[]): ProjectLink[] {
  const candidates = [...(remote ? remoteLinks(remote, files) : []), ...(manifest ? manifestLinks(manifest) : [])]
  const seen = new Set<string>()
  return candidates.filter((link) => {
    const key = comparableUrl(link.url)
    if (seen.has(key)) {
      return false
    }
    seen.add(key)
    return true
  })
}
