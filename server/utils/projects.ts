import { hostname } from 'node:os'
import type { H3Event } from 'h3'
import { createProjectRepository } from '../repositories/project-repository'
import { createPathValidator } from '../services/path-validator'
import { createProjectScanner } from '../services/project-scanner'
import { createProjectService } from '../services/project-service'
import { createScanService } from '../services/scan-service'
import { createGitInspector } from '../services/git-inspector'
import { createInsightService, createProjectInspector } from '../services/insight-service'
import { createChangesService } from '../services/changes-service'
import { createDetailsService } from '../services/details-service'
import { createFileInspector } from '../services/file-inspector'
import { createMakefileReader } from '../services/makefile-reader'
import { createNodeVersionReader } from '../services/node-version-reader'
import { createReadmeReader } from '../services/readme-reader'
import { createManifestReader } from '../services/manifest-reader'
import { createWorkingTreeInspector } from '../services/working-tree-inspector'
import { createStackDetector } from '../services/stack-detector'
import { createCachedHistoryReader, createHistoryReader } from '../services/history-reader'
import { createStatsService } from '../services/stats-service'
import { createRunDetector } from '../services/run-detector'
import { createRunService } from '../services/run-service'
import { createTabConfigWriter } from '../services/tab-config-writer'
import { createWarpLauncher } from '../services/warp-launcher'
import { createDockerClient } from '../services/docker-client'
import { createRuntimeService } from '../services/runtime-service'
import { createFolderChecker } from '../services/folder-checker'
import type { ChangesService } from '../types/changes'
import type { DetailsService } from '../types/details'
import type { FolderChecker } from '../types/health'
import type { InsightService } from '../types/insight'
import type { ProjectService } from '../types/project'
import type { RunService } from '../types/run'
import type { RuntimeService } from '../types/runtime'
import type { ScanService } from '../types/scan'
import type { StatsService } from '../types/stats'

const HISTORY_TTL_MS = 5 * 60 * 1000
const histories = createCachedHistoryReader(createHistoryReader(), HISTORY_TTL_MS)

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

export function useFolderChecker(event: H3Event): FolderChecker {
  const { repository, paths } = buildServices(event)
  return createFolderChecker(repository, paths)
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
  const manifests = createManifestReader()
  return createDetailsService(
    repository,
    paths,
    createProjectInspector(createStackDetector(), git),
    git,
    manifests,
    createFileInspector(),
    createRunDetector(manifests),
    createMakefileReader(),
    createReadmeReader(),
    createNodeVersionReader(),
  )
}

export function useChangesService(event: H3Event): ChangesService {
  const { repository, paths } = buildServices(event)
  return createChangesService(repository, paths, createWorkingTreeInspector())
}

export function useStatsService(event: H3Event): StatsService {
  const { repository, paths } = buildServices(event)
  return createStatsService(repository, paths, histories)
}

function useWarpLauncher(event: H3Event) {
  return createWarpLauncher(createTabConfigWriter(useRuntimeConfig(event).warpTabConfigsDir))
}

export function useRunService(event: H3Event): RunService {
  const { repository, paths } = buildServices(event)
  return createRunService(
    repository,
    paths,
    createRunDetector(createManifestReader()),
    createMakefileReader(),
    useWarpLauncher(event),
  )
}

export function useRuntimeService(event: H3Event): RuntimeService {
  const { repository, paths } = buildServices(event)
  return createRuntimeService(repository, paths, createDockerClient(useRuntimeConfig(event).dockerHost), useWarpLauncher(event), hostname())
}
