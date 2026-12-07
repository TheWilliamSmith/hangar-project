import type { H3Event } from 'h3'
import { createProjectRepository } from '../repositories/project-repository'
import { createPathValidator } from '../services/path-validator'
import { createProjectScanner } from '../services/project-scanner'
import { createProjectService } from '../services/project-service'
import { createScanService } from '../services/scan-service'
import { createGitInspector } from '../services/git-inspector'
import { createInsightService, createProjectInspector } from '../services/insight-service'
import { createDetailsService } from '../services/details-service'
import { createFileInspector } from '../services/file-inspector'
import { createManifestReader } from '../services/manifest-reader'
import { createStackDetector } from '../services/stack-detector'
import type { DetailsService } from '../types/details'
import type { InsightService } from '../types/insight'
import type { ProjectService } from '../types/project'
import type { ScanService } from '../types/scan'

function buildServices(event: H3Event) {
  const { projectsRoot } = useRuntimeConfig(event)
  const repository = createProjectRepository(usePrisma())
  const paths = createPathValidator(projectsRoot)
  const projects = createProjectService(repository, paths)
  return { projectsRoot, repository, paths, projects }
}

export function useProjectService(event: H3Event): ProjectService {
  return buildServices(event).projects
}

export function useScanService(event: H3Event): ScanService {
  const { projectsRoot, repository, projects } = buildServices(event)
  return createScanService(createProjectScanner(projectsRoot), repository, projects)
}

export function useInsightService(event: H3Event): InsightService {
  const { repository, paths } = buildServices(event)
  return createInsightService(repository, paths, createProjectInspector(createStackDetector(), createGitInspector()))
}

export function useDetailsService(event: H3Event): DetailsService {
  const { repository, paths } = buildServices(event)
  const git = createGitInspector()
  return createDetailsService(repository, paths, createProjectInspector(createStackDetector(), git), git, createManifestReader(), createFileInspector())
}
