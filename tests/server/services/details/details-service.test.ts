import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { DomainError } from '../../../../server/errors/domain-error'
import { createProjectRepository } from '../../../../server/repositories/project-repository'
import { createDetailsService } from '../../../../server/services/details/details-service'
import type { FileInspector, MakefileReader, ManifestReader, NodeVersionReader, ReadmeReader } from '../../../../server/types/details'
import type { GitInspector, ProjectInspector } from '../../../../server/types/insight'
import type { PathValidator } from '../../../../server/types/project'
import type { RunDetector } from '../../../../server/types/run'
import type { PackageManifest } from '../../../../shared/types/details'
import { createTestDatabase, type TestDatabase } from '../../../helpers/database'

describe('DetailsService', () => {
  let database: TestDatabase

  const paths: PathValidator = {
    resolve: async (path) => {
      if (path === '/missing') {
        throw new DomainError('invalid_path', 'Path does not exist')
      }
      return `/real${path}`
    },
  }
  const remote = { provider: 'gitlab' as const, url: 'https://gitlab.com/me/api' }
  const inspected: string[] = []
  const inspect: ProjectInspector = async (path) => {
    inspected.push(path)
    return { stacks: ['nestjs'], branch: 'main', remote }
  }
  const gitDetails = { branches: ['develop', 'main'], branchCount: 2, lastActivity: { message: 'commit: init', date: '2026-12-01T10:00:00.000Z' } }
  const git: GitInspector = {
    branch: async () => null,
    remote: async () => null,
    details: async path => (path === '/real/dev/api' ? gitDetails : null),
  }
  const manifest: PackageManifest = {
    name: 'api',
    version: '1.0.0',
    description: null,
    packageManager: 'pnpm@10.0.0',
    node: '>=24',
    volta: '24.1.0',
    homepage: 'https://gitlab.com/me/api#readme',
    bugs: null,
    scripts: [{ name: 'dev', command: 'nest start --watch' }],
    dependencies: 3,
    devDependencies: 5,
  }
  const manifests: ManifestReader = { read: async () => manifest }
  const files: FileInspector = { inspect: async () => ['readme', 'tests'] }

  beforeAll(async () => {
    database = await createTestDatabase()
  })

  afterAll(async () => {
    await database.dispose()
  })

  const runs: RunDetector = { detect: async () => ['pnpm dev'] }
  const makefile = { file: 'Makefile', targets: [{ name: 'up', description: 'Start', recipe: ['docker compose up'] }], truncated: false }
  const makefiles: MakefileReader = { read: async () => makefile }
  const readme = { file: 'README.md', blocks: [{ type: 'paragraph' as const, children: [{ type: 'text' as const, value: 'Hello' }] }], truncated: false }
  const readmes: ReadmeReader = { read: async () => readme }
  const nodeVersions: NodeVersionReader = { read: async () => [{ source: '.nvmrc', version: '24' }] }

  function service() {
    return createDetailsService(createProjectRepository(database.prisma), paths, inspect, git, manifests, files, runs, makefiles, readmes, nodeVersions)
  }

  it('gathers every detail from the resolved project folder', async () => {
    const api = await database.prisma.project.create({ data: { name: 'api', path: '/dev/api' } })

    await expect(service().get(api.id)).resolves.toEqual({
      available: true,
      insight: { stacks: ['nestjs'], branch: 'main', remote },
      manifest,
      git: gitDetails,
      files: ['readme', 'tests'],
      detectedLinks: [
        { label: 'Repository', url: 'https://gitlab.com/me/api', icon: 'gitlab' },
        { label: 'Merge requests', url: 'https://gitlab.com/me/api/-/merge_requests', icon: 'git-branch' },
        { label: 'Issues', url: 'https://gitlab.com/me/api/-/issues', icon: 'bug' },
      ],
      runSuggestions: ['pnpm dev'],
      makefile,
      readme,
      nodeVersions: [{ source: '.nvmrc', version: '24' }, { source: 'volta', version: '24.1.0' }, { source: 'engines', version: '>=24' }],
    })
    expect(inspected).toEqual(['/real/dev/api'])
  })

  it('reports a folder that cannot be reached without reading it', async () => {
    const missing = await database.prisma.project.create({ data: { name: 'missing', path: '/missing' } })

    await expect(service().get(missing.id)).resolves.toEqual({
      available: false,
      insight: { stacks: [], branch: null, remote: null },
      manifest: null,
      git: null,
      files: [],
      detectedLinks: [],
      runSuggestions: [],
      makefile: null,
      readme: null,
      nodeVersions: [],
    })
  })

  it('fails for an unknown project', async () => {
    await expect(service().get('unknown')).rejects.toMatchObject({ kind: 'not_found' })
  })
})
