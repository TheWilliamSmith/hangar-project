import { describe, expect, it, vi } from 'vitest'
import { createDockerClient } from '../../../../server/services/runtime/docker-client'

function respond(body: unknown, ok = true): typeof fetch {
  return vi.fn(async () => ({ ok, json: async () => body }) as Response)
}

describe('createDockerClient', () => {
  it('lists every container through the proxy', async () => {
    const request = respond([{ Id: 'a' }])

    await expect(createDockerClient('http://docker-proxy:2375', request).listContainers()).resolves.toEqual([{ Id: 'a' }])
    expect(String(vi.mocked(request).mock.calls[0]?.[0])).toBe('http://docker-proxy:2375/containers/json?all=1')
  })

  it('returns an empty list for an unexpected body', async () => {
    await expect(createDockerClient('http://docker-proxy:2375', respond({ message: 'x' })).listContainers()).resolves.toEqual([])
  })

  it('reports a missing configuration, an error answer and a network failure', async () => {
    const failing: typeof fetch = vi.fn(async () => {
      throw new Error('ECONNREFUSED')
    })

    await expect(createDockerClient('', respond([])).listContainers()).rejects.toMatchObject({ kind: 'unavailable', message: expect.stringContaining('NUXT_DOCKER_HOST') })
    await expect(createDockerClient('http://docker-proxy:2375', respond([], false)).listContainers()).rejects.toMatchObject({ kind: 'unavailable' })
    await expect(createDockerClient('http://docker-proxy:2375', failing).listContainers()).rejects.toMatchObject({ kind: 'unavailable' })
  })
})
