import type { ProjectDetails } from '../../../shared/types/details'
import { DomainError } from '../../errors/domain-error'
import type { DetailsService, FileInspector, MakefileReader, ManifestReader, NodeVersionReader, ReadmeReader } from '../../types/details'
import type { GitInspector, ProjectInspector } from '../../types/insight'
import type { PathValidator, ProjectRepository } from '../../types/project'
import type { RunDetector } from '../../types/run'
import { EMPTY_INSIGHT } from '../project/insight-service'
import { detectLinks } from './link-detector'
import { manifestNodeHints } from './node-version-reader'

const UNAVAILABLE: ProjectDetails = { available: false, insight: EMPTY_INSIGHT, manifest: null, git: null, files: [], detectedLinks: [], runSuggestions: [], makefile: null, readme: null, nodeVersions: [] }

export function createDetailsService(
  repository: ProjectRepository,
  paths: PathValidator,
  inspect: ProjectInspector,
  git: GitInspector,
  manifests: ManifestReader,
  files: FileInspector,
  runs: RunDetector,
  makefiles: MakefileReader,
  readmes: ReadmeReader,
  nodeVersions: NodeVersionReader,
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
      const [insight, manifest, details, found, runSuggestions, makefile, readme, versionFiles] = await Promise.all([
        inspect(resolved),
        manifests.read(resolved),
        git.details(resolved),
        files.inspect(resolved),
        runs.detect(resolved),
        makefiles.read(resolved),
        readmes.read(resolved),
        nodeVersions.read(resolved),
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
        readme,
        nodeVersions: [...versionFiles, ...manifestNodeHints(manifest)],
      }
    },
  }
}
