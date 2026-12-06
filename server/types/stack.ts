import type { ProjectStacks, StackId } from '../../shared/types/stack'

export interface StackDetector {
  detect(path: string): Promise<StackId[]>
}

export interface StackService {
  list(): Promise<ProjectStacks>
}
