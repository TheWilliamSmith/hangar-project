import type { StackId } from '../../shared/types/stack'

export interface StackDetector {
  detect(path: string): Promise<StackId[]>
}
