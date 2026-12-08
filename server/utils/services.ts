import type { H3Event } from 'h3'
import { hostname } from 'node:os'
import { createProjectRepository } from '../repositories/project-repository'
import { createSettingsRepository } from '../repositories/settings-repository'
import { createConfigService } from '../services/config/config-service'
import { createDetailsService } from '../services/details/details-service'
import { createMakefileReader } from '../services/details/makefile-reader'
import { createManifestReader } from '../services/details/manifest-reader'
import { createNodeVersionReader } from '../services/details/node-version-reader'
import { createReadmeReader } from '../services/details/readme-reader'
import { createRunDetector } from '../services/details/run-detector'
import { createFileInspector } from '../services/filesystem/file-inspector'
import { createChangesService } from '../services/git/changes-service'
import { createChangesSnapshots } from '../services/git/changes-snapshots'
import { createGitInspector } from '../services/git/git-inspector'
import { createCachedHistoryReader, createHistoryReader } from '../services/git/history-reader'
import { createWorkingTreeInspector } from '../services/git/working-tree-inspector'
import { createFolderChecker } from '../services/health/folder-checker'
import { createRunService } from '../services/launch/run-service'
import { createTabConfigWriter } from '../services/launch/tab-config-writer'
import { createWarpLauncher } from '../services/launch/warp-launcher'
import { createInsightService, createProjectInspector } from '../services/project/insight-service'
import { createProjectScanner } from '../services/project/project-scanner'
import { createProjectService } from '../services/project/project-service'
import { createScanService } from '../services/project/scan-service'
import { createStackDetector } from '../services/project/stack-detector'
import { createDockerClient } from '../services/runtime/docker-client'
import { createRuntimeService } from '../services/runtime/runtime-service'
import { createPathValidator } from '../services/security/path-validator'
import { createSettingsService } from '../services/settings/settings-service'
import { createStatsService } from '../services/stats/stats-service'
import type { ChangesService } from '../types/changes'
import type { ConfigService } from '../types/config'
import type { DetailsService } from '../types/details'
import type { FolderChecker } from '../types/health'
import type { InsightService } from '../types/insight'
import type { ProjectService } from '../types/project'
import type { RunService } from '../types/run'
import type { RuntimeService } from '../types/runtime'
import type { ScanService } from '../types/scan'
import type { SettingsService } from '../types/settings'
import type { StatsService } from '../types/stats'

const HISTORY_TTL_MS = 5 * 60 * 1000
const histories = createCachedHistoryReader(createHistoryReader(), HISTORY_TTL_MS)
const changeSnapshots = createChangesSnapshots()

function buildServices(event?: H3Event) {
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

export function useChangesService(event?: H3Event): ChangesService {
  const { repository, paths } = buildServices(event)
  return createChangesService(repository, paths, createWorkingTreeInspector(), changeSnapshots)
}

export function useStatsService(event?: H3Event): StatsService {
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

export function useSettingsService(_event: H3Event): SettingsService {
  return createSettingsService(createSettingsRepository(usePrisma()))
}

export function useConfigService(event: H3Event): ConfigService {
  const { repository, paths, projects } = buildServices(event)
  return createConfigService(repository, projects, paths, useSettingsService(event))
}
