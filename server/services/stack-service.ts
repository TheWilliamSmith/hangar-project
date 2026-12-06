import type { ProjectStacks } from '../../shared/types/stack'
import type { ProjectRepository } from '../types/project'
import type { StackDetector, StackService } from '../types/stack'

export function createStackService(repository: ProjectRepository, detector: StackDetector): StackService {
  return {
    async list(): Promise<ProjectStacks> {
      const projects = await repository.findAll()
      const stacks = await Promise.all(projects.map(project => detector.detect(project.path)))
      return Object.fromEntries(projects.map((project, index) => [project.id, stacks[index] ?? []]))
    },
  }
}
