import type { StackId } from './stack'

export const REMOTE_PROVIDERS = ['github', 'gitlab', 'bitbucket', 'other'] as const

export type RemoteProvider = (typeof REMOTE_PROVIDERS)[number]

export interface RemoteRepository {
  provider: RemoteProvider
  url: string
}

export interface ProjectInsight {
  stacks: StackId[]
  branch: string | null
  remote: RemoteRepository | null
}

export type ProjectInsights = Record<string, ProjectInsight>
