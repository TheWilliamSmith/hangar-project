import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createHealthChecker } from '../../../../server/services/health/health'
import type { DatabaseProbe, FolderChecker } from '../../../../server/types/health'
import type { FolderState } from '../../../../shared/types/health'

function probe(reachable: boolean): DatabaseProbe {
  return { isReachable: async () => reachable }
}

const FOLDERS: Record<string, FolderState> = { kept: 'available', gone: 'missing' }

function folders(result: Record<string, FolderState> | Error = FOLDERS): FolderChecker {
  return { check: async () => (result instanceof Error ? Promise.reject(result) : result) }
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
    await expect(createHealthChecker(root, probe(true), folders()).check()).resolves.toEqual({
      status: 'ok',
      projectsRootReadable: true,
      databaseReachable: true,
      folders: FOLDERS,
    })
  })

  it('reports degraded when the database is unreachable', async () => {
    await expect(createHealthChecker(root, probe(false), folders()).check()).resolves.toEqual({
      status: 'degraded',
      projectsRootReadable: true,
      databaseReachable: false,
      folders: {},
    })
  })

  it('reports degraded when the projects root does not exist', async () => {
    await expect(createHealthChecker(join(root, 'missing'), probe(true), folders()).check()).resolves.toEqual({
      status: 'degraded',
      projectsRootReadable: false,
      databaseReachable: true,
      folders: {},
    })
  })

  it('reports degraded when the projects root is a file', async () => {
    await expect(createHealthChecker(join(root, 'file.txt'), probe(true), folders()).check()).resolves.toEqual({
      status: 'degraded',
      projectsRootReadable: false,
      databaseReachable: true,
      folders: {},
    })
  })

  it('reports degraded when the projects root is empty', async () => {
    await expect(createHealthChecker('', probe(true), folders()).check()).resolves.toEqual({
      status: 'degraded',
      projectsRootReadable: false,
      databaseReachable: true,
      folders: {},
    })
  })

  it('stays ok when project folders are missing, so the container stays healthy', async () => {
    const report = await createHealthChecker(root, probe(true), folders({ gone: 'missing' })).check()

    expect(report.status).toBe('ok')
    expect(report.folders).toEqual({ gone: 'missing' })
  })

  it('reports no folder when the folder check fails', async () => {
    await expect(createHealthChecker(root, probe(true), folders(new Error('boom'))).check()).resolves.toMatchObject({ status: 'ok', folders: {} })
  })
})
