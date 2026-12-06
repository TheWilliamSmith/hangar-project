import type { H3Event } from 'h3'
import { createProjectRepository } from '../repositories/project-repository'
import { createPathValidator } from '../services/path-validator'
import { createProjectService } from '../services/project-service'
import type { ProjectService } from '../types/project'

export function useProjectService(event: H3Event): ProjectService {
  const { projectsRoot } = useRuntimeConfig(event)
  return createProjectService(createProjectRepository(usePrisma()), createPathValidator(projectsRoot))
}
