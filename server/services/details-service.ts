import type { ProjectDetails } from '../../shared/types/details'
import { DomainError } from '../errors/domain-error'
import type { DetailsService, FileInspector, MakefileReader, ManifestReader } from '../types/details'
import type { GitInspector, ProjectInspector } from '../types/insight'
import type { PathValidator, ProjectRepository } from '../types/project'
import type { RunDetector } from '../types/run'
import { EMPTY_INSIGHT } from './insight-service'
import { detectLinks } from './link-detector'

const UNAVAILABLE: ProjectDetails = { available: false, insight: EMPTY_INSIGHT, manifest: null, git: null, files: [], detectedLinks: [], runSuggestions: [], makefile: null }

export function createDetailsService(
  repository: ProjectRepository,
  paths: PathValidator,
  inspect: ProjectInspector,
  git: GitInspector,
  manifests: ManifestReader,
  files: FileInspector,
  runs: RunDetector,
  makefiles: MakefileReader,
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
      const [insight, manifest, details, found, runSuggestions, makefile] = await Promise.all([
        inspect(resolved),
        manifests.read(resolved),
        git.details(resolved),
        files.inspect(resolved),
        runs.detect(resolved),
        makefiles.read(resolved),
      ])
      return {
        available: true,
        insight,
        manifest,
        git: details,
        files: found,
        detectedLinks: detectLinks(insight.remote, manifest, found),
        runSuggestions,
        makefile,
      }
    },
  }
}
