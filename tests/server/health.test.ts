import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createHealthChecker } from '../../server/services/health'

describe('createHealthChecker', () => {
  let root: string

  beforeAll(async () => {
    root = await mkdtemp(join(tmpdir(), 'hangar-health-'))
    await writeFile(join(root, 'file.txt'), '')
  })

  afterAll(async () => {
    await rm(root, { recursive: true, force: true })
  })

  it('reports ok when the projects root is a readable directory', async () => {
    await expect(createHealthChecker(root).check()).resolves.toEqual({
      status: 'ok',
      projectsRootReadable: true,
    })
  })

  it('reports degraded when the projects root does not exist', async () => {
    await expect(createHealthChecker(join(root, 'missing')).check()).resolves.toEqual({
      status: 'degraded',
      projectsRootReadable: false,
    })
  })

  it('reports degraded when the projects root is a file', async () => {
    await expect(createHealthChecker(join(root, 'file.txt')).check()).resolves.toEqual({
      status: 'degraded',
      projectsRootReadable: false,
    })
  })

  it('reports degraded when the projects root is empty', async () => {
    await expect(createHealthChecker('').check()).resolves.toEqual({
      status: 'degraded',
      projectsRootReadable: false,
    })
  })
})
