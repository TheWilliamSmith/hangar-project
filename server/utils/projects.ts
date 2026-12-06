import type { H3Event } from 'h3'
import { createProjectRepository } from '../repositories/project-repository'
import { createPathValidator } from '../services/path-validator'
import { createProjectScanner } from '../services/project-scanner'
import { createProjectService } from '../services/project-service'
import { createScanService } from '../services/scan-service'
import { createStackDetector } from '../services/stack-detector'
import { createStackService } from '../services/stack-service'
import type { ProjectService } from '../types/project'
import type { ScanService } from '../types/scan'
import type { StackService } from '../types/stack'

function buildServices(event: H3Event) {
  const { projectsRoot } = useRuntimeConfig(event)
  const repository = createProjectRepository(usePrisma())
  const projects = createProjectService(repository, createPathValidator(projectsRoot))
  return { projectsRoot, repository, projects }
}

export function useProjectService(event: H3Event): ProjectService {
  return buildServices(event).projects
}

export function useScanService(event: H3Event): ScanService {
  const { projectsRoot, repository, projects } = buildServices(event)
  return createScanService(createProjectScanner(projectsRoot), repository, projects)
}

export function useStackService(event: H3Event): StackService {
  return createStackService(buildServices(event).repository, createStackDetector())
}
