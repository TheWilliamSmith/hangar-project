import type { ProjectDetails } from '../../shared/types/details'
import { DomainError } from '../errors/domain-error'
import type { DetailsService, FileInspector, ManifestReader } from '../types/details'
import type { GitInspector, ProjectInspector } from '../types/insight'
import type { PathValidator, ProjectRepository } from '../types/project'
import { EMPTY_INSIGHT } from './insight-service'
import { detectLinks } from './link-detector'

const UNAVAILABLE: ProjectDetails = { available: false, insight: EMPTY_INSIGHT, manifest: null, git: null, files: [], detectedLinks: [] }

export function createDetailsService(
  repository: ProjectRepository,
  paths: PathValidator,
  inspect: ProjectInspector,
  git: GitInspector,
  manifests: ManifestReader,
  files: FileInspector,
): DetailsService {
  return {
    async get(id: string): Promise<ProjectDetails> {
      const project = await repository.findById(id)
      if (!project) {
        throw new DomainError('not_found', 'Project not found')
      }
      const resolved = await paths.resolve(project.path).catch(() => null)
      if (!resolved) {
        return UNAVAILABLE
      }
      const [insight, manifest, details, found] = await Promise.all([
        inspect(resolved),
        manifests.read(resolved),
        git.details(resolved),
        files.inspect(resolved),
      ])
      return { available: true, insight, manifest, git: details, files: found, detectedLinks: detectLinks(insight.remote, manifest, found) }
    },
  }
}
