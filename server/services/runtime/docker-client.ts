import { DomainError } from '../../errors/domain-error'
import type { DockerClient } from '../../types/runtime'

const TIMEOUT_MS = 3000
const LIST_PATH = '/containers/json?all=1'

export const DOCKER_NOT_CONFIGURED = 'Docker is not connected: start the docker-proxy service and set NUXT_DOCKER_HOST'

export function createDockerClient(host: string, request: typeof fetch = fetch): DockerClient {
  return {
    async listContainers(): Promise<unknown[]> {
      if (!host) {
        throw new DomainError('unavailable', DOCKER_NOT_CONFIGURED)
      }
      const response = await request(new URL(LIST_PATH, host), { signal: AbortSignal.timeout(TIMEOUT_MS) }).catch(() => null)
      if (!response?.ok) {
        throw new DomainError('unavailable', 'Docker did not answer: check that Docker and the docker-proxy service are running')
      }
      const body: unknown = await response.json().catch(() => null)
      return Array.isArray(body) ? body : []
    },
  }
}
