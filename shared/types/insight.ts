import type { StackId } from './stack'

export interface ProjectInsight {
  stacks: StackId[]
  branch: string | null
}

export type ProjectInsights = Record<string, ProjectInsight>
