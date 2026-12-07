import type { OpenResult } from '../../shared/types/launch'
import type { StopInput } from '../../shared/schemas/runtime'
import type { RuntimeOverview } from '../../shared/types/runtime'

export interface DockerClient {
  listContainers(): Promise<unknown[]>
}

export interface RuntimeService {
  overview(): Promise<RuntimeOverview>
  relaunch(key: string): Promise<OpenResult>
  stop(input: StopInput): Promise<OpenResult>
}
