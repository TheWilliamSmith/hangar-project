import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { DomainError } from '../../../../server/errors/domain-error'
import { createProjectRepository } from '../../../../server/repositories/project-repository'
import { createRunService, tabConfigStem } from '../../../../server/services/launch/run-service'
import { createWarpLauncher } from '../../../../server/services/launch/warp-launcher'
import type { MakefileReader } from '../../../../server/types/details'
import type { PathValidator } from '../../../../server/types/project'
import type { RunDetector, TabConfigWriter } from '../../../../server/types/run'
import { createTestDatabase, type TestDatabase } from '../../../helpers/database'

const now = new Date('2026-12-07T12:00:00.000Z')

describe('RunService', () => {
  let database: TestDatabase

  const paths: PathValidator = {
    resolve: async (path) => {
      if (path === '/outside') {
        throw new DomainError('invalid_path', 'Path must be inside the projects root')
      }
      return `/real${path}`
    },
  }

  function setup(detected: string[] = ['pnpm dev', 'docker compose up']) {
    const written: { stem: string, content: string }[] = []
    const detector: RunDetector = { detect: vi.fn(async () => detected) }
    const writer: TabConfigWriter = {
      write: async (stem, content) => {
        written.push({ stem, content })
      },
    }
    const makefiles: MakefileReader = {
      read: async () => ({ file: 'Makefile', targets: [{ name: 'up', description: null, recipe: [] }], truncated: false }),
    }
    const service = createRunService(createProjectRepository(database.prisma), paths, detector, makefiles, createWarpLauncher(writer), () => now)
    return { service, written, detector }
  }

  beforeAll(async () => {
    database = await createTestDatabase()
  })

  afterAll(async () => {
    await database.dispose()
  })

  it('runs the first detected command and marks the project as opened', async () => {
    const project = await database.prisma.project.create({ data: { name: 'api', path: '/dev/api' } })
    const { service, written, detector } = setup()

    const result = await service.run(project.id)

    expect(result).toEqual({ url: `warp://tab_config/${tabConfigStem(project.id)}` })
    expect(detector.detect).toHaveBeenCalledWith('/real/dev/api')
    expect(written).toHaveLength(1)
    expect(written[0]?.stem).toBe(tabConfigStem(project.id))
    expect(written[0]?.content).toContain('name = "Hangar: api"')
    expect(written[0]?.content).toContain('directory = "/real/dev/api"')
    expect(written[0]?.content).toContain('commands = ["pnpm dev"]')
    expect(written[0]?.content).not.toContain('docker compose up')
    await expect(database.prisma.project.findUniqueOrThrow({ where: { id: project.id } })).resolves.toMatchObject({ lastOpenedAt: now })
  })

  it('runs the saved commands in split panes without detecting', async () => {
    const project = await database.prisma.project.create({
      data: { name: 'site', path: '/dev/site', runCommands: JSON.stringify(['docker compose up', 'pnpm dev']) },
    })
    const { service, written, detector } = setup()

    await service.run(project.id)

    expect(detector.detect).not.toHaveBeenCalled()
    expect(written[0]?.content).toContain('split = "horizontal"')
    expect(written[0]?.content).toContain('commands = ["docker compose up"]')
    expect(written[0]?.content).toContain('commands = ["pnpm dev"]')
  })

  it('refuses a project without any command', async () => {
    const project = await database.prisma.project.create({ data: { name: 'notes', path: '/dev/notes' } })
    const { service, written } = setup([])

    await expect(service.run(project.id)).rejects.toMatchObject({ kind: 'invalid_input', message: expect.stringContaining('No command to run notes') })
    expect(written).toEqual([])
  })

  it('refuses a folder outside the projects root or one Warp would read as a parameter', async () => {
    const outside = await database.prisma.project.create({ data: { name: 'out', path: '/outside' } })
    const templated = await database.prisma.project.create({ data: { name: 'tpl', path: '/dev/{{x}}' } })
    const { service, written } = setup()

    await expect(service.run(outside.id)).rejects.toMatchObject({ kind: 'invalid_path' })
    await expect(service.run(templated.id)).rejects.toMatchObject({ kind: 'invalid_path' })
    expect(written).toEqual([])
  })

  it('runs a Makefile target in one pane', async () => {
    const project = await database.prisma.project.create({ data: { name: 'stack', path: '/dev/stack', runCommands: JSON.stringify(['pnpm dev']) } })
    const { service, written, detector } = setup()

    await service.run(project.id, 'up')

    expect(detector.detect).not.toHaveBeenCalled()
    expect(written[0]?.content).toContain('commands = ["make up"]')
    expect(written[0]?.content).not.toContain('pnpm dev')
  })

  it('refuses a target the Makefile does not define', async () => {
    const project = await database.prisma.project.create({ data: { name: 'other', path: '/dev/other' } })
    const { service, written } = setup()

    await expect(service.run(project.id, 'deploy')).rejects.toMatchObject({ kind: 'invalid_input', message: 'The Makefile has no "deploy" target' })
    expect(written).toEqual([])
  })

  it('reports an unknown project', async () => {
    await expect(setup().service.run('missing')).rejects.toMatchObject({ kind: 'not_found' })
  })

  it('builds a lowercase file name from the id', () => {
    expect(tabConfigStem('Cmabc123')).toBe('hangar_cmabc123')
  })
})
