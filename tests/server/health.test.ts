import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createHealthChecker } from '../../server/services/health'
import type { DatabaseProbe } from '../../server/types/health'

function probe(reachable: boolean): DatabaseProbe {
  return { isReachable: async () => reachable }
}

describe('createHealthChecker', () => {
  let root: string

  beforeAll(async () => {
    root = await mkdtemp(join(tmpdir(), 'hangar-health-'))
    await writeFile(join(root, 'file.txt'), '')
  })

  afterAll(async () => {
    await rm(root, { recursive: true, force: true })
  })

  it('reports ok when the projects root is readable and the database is reachable', async () => {
    await expect(createHealthChecker(root, probe(true)).check()).resolves.toEqual({
      status: 'ok',
      projectsRootReadable: true,
      databaseReachable: true,
    })
  })

  it('reports degraded when the database is unreachable', async () => {
    await expect(createHealthChecker(root, probe(false)).check()).resolves.toEqual({
      status: 'degraded',
      projectsRootReadable: true,
      databaseReachable: false,
    })
  })

  it('reports degraded when the projects root does not exist', async () => {
    await expect(createHealthChecker(join(root, 'missing'), probe(true)).check()).resolves.toEqual({
      status: 'degraded',
      projectsRootReadable: false,
      databaseReachable: true,
    })
  })

  it('reports degraded when the projects root is a file', async () => {
    await expect(createHealthChecker(join(root, 'file.txt'), probe(true)).check()).resolves.toEqual({
      status: 'degraded',
      projectsRootReadable: false,
      databaseReachable: true,
    })
  })

  it('reports degraded when the projects root is empty', async () => {
    await expect(createHealthChecker('', probe(true)).check()).resolves.toEqual({
      status: 'degraded',
      projectsRootReadable: false,
      databaseReachable: true,
    })
  })
})
