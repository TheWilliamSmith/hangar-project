import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { DomainError } from '../../../../server/errors/domain-error'
import { createProjectRepository } from '../../../../server/repositories/project-repository'
import { DOCKER_NOT_CONFIGURED } from '../../../../server/services/runtime/docker-client'
import { createRuntimeService, runtimeStem, stopStem } from '../../../../server/services/runtime/runtime-service'
import type { PathValidator } from '../../../../server/types/project'
import type { TabLaunch, WarpLauncher } from '../../../../server/types/run'
import type { DockerClient } from '../../../../server/types/runtime'
import { createTestDatabase, type TestDatabase } from '../../../helpers/database'
import { composeLabels, dockerContainer } from '../../../helpers/docker'

const now = new Date('2026-12-07T12:00:00.000Z')
const SELF_ID = 'cccccccccccc'

const containers = [
  dockerContainer({ name: 'shop-web-1', labels: composeLabels('shop', '/dev/shop', 'web') }),
  dockerContainer({ id: 'b'.repeat(64), name: 'shop-db-1', state: 'restarting', labels: composeLabels('shop', '/dev/shop', 'db') }),
  dockerContainer({ id: 'd'.repeat(64), name: 'shop-seed-1', state: 'exited', labels: composeLabels('shop', '/dev/shop', 'seed') }),
  dockerContainer({ id: `${SELF_ID}${'0'.repeat(52)}`, name: 'hangar-app-1', labels: composeLabels('hangar', '/dev/hangar', 'app') }),
  dockerContainer({ name: 'hangar-caddy-1', labels: composeLabels('hangar', '/dev/hangar', 'caddy') }),
  dockerContainer({ name: 'cache', labels: {} }),
  dockerContainer({
    name: 'tl-api-1',
    state: 'exited',
    labels: composeLabels('tl-develop', '/dev/tl', 'api', ['/dev/tl/docker/dev/compose.yml', '/dev/tl/docker/it\'s.yml']),
  }),
  dockerContainer({ name: 'out-db-1', state: 'exited', labels: composeLabels('out', '/outside/out', 'db') }),
  dockerContainer({ name: 'esc-db-1', state: 'exited', labels: composeLabels('esc', '/dev/esc', 'db', ['/outside/compose.yml']) }),
  dockerContainer({ name: 'pensive_neumann', state: 'exited', labels: { 'devcontainer.local_folder': '/dev/tools' } }),
  dockerContainer({ name: 'redis', state: 'exited' }),
]

describe('RuntimeService', () => {
  let database: TestDatabase

  const paths: PathValidator = {
    resolve: async (path) => {
      if (path.startsWith('/outside')) {
        throw new DomainError('invalid_path', 'Path must be inside the projects root')
      }
      return path
    },
  }

  function setup(docker: DockerClient = { listContainers: async () => containers }) {
    const launched: TabLaunch[] = []
    const warp: WarpLauncher = {
      launch: async (tab) => {
        launched.push(tab)
        return { url: `warp://tab_config/${tab.stem}` }
      },
    }
    return { service: createRuntimeService(createProjectRepository(database.prisma), paths, docker, warp, SELF_ID, () => now), launched }
  }

  beforeAll(async () => {
    database = await createTestDatabase()
    await database.prisma.project.create({ data: { name: 'shop', path: '/dev/shop' } })
  })

  afterAll(async () => {
    await database.dispose()
  })

  it('lists the groups matched to Hangar projects', async () => {
    const overview = await setup().service.overview()

    expect(overview).toMatchObject({ available: true, message: null, checkedAt: now.toISOString() })
    expect(overview.groups.map(group => group.name)).toEqual(['cache', 'hangar', 'shop', 'esc', 'out', 'redis', 'tl-develop', 'tools'])
    expect(overview.groups[2]).toMatchObject({ running: true, self: false, projectId: expect.any(String) })
    expect(overview.groups[1]).toMatchObject({ name: 'hangar', self: true })
  })

  it('reports Docker as unavailable without failing', async () => {
    const { service } = setup({
      listContainers: async () => {
        throw new DomainError('unavailable', DOCKER_NOT_CONFIGURED)
      },
    })

    await expect(service.overview()).resolves.toEqual({ available: false, message: DOCKER_NOT_CONFIGURED, checkedAt: now.toISOString(), groups: [] })
  })

  it('relaunches a stopped compose project in Warp with its compose files', async () => {
    const { service, launched } = setup()
    const key = 'compose:tl-develop:/dev/tl'

    await expect(service.relaunch(key)).resolves.toEqual({ url: `warp://tab_config/${runtimeStem(key)}` })
    expect(launched).toEqual([{
      stem: runtimeStem(key),
      name: 'Hangar: tl-develop',
      directory: '/dev/tl',
      commands: ['docker compose -p \'tl-develop\' -f \'/dev/tl/docker/dev/compose.yml\' -f \'/dev/tl/docker/it\'\\\'\'s.yml\' up -d'],
    }])
  })

  it('reopens a stopped dev container in VS Code', async () => {
    const { service, launched } = setup()

    await expect(service.relaunch('devcontainer:/dev/tools')).resolves.toEqual({
      url: `vscode://vscode-remote/dev-container+${Buffer.from('/dev/tools').toString('hex')}/workspaces/tools`,
    })
    expect(launched).toEqual([])
  })

  it.each([
    ['a running project', 'compose:shop:/dev/shop', 'invalid_input'],
    ['an unknown key', 'compose:nope:/dev/nope', 'not_found'],
    ['a folder outside the projects root', 'compose:out:/outside/out', 'invalid_path'],
    ['a compose file outside the projects root', 'compose:esc:/dev/esc', 'invalid_path'],
  ])('refuses %s', async (_, key, kind) => {
    const { service, launched } = setup()

    await expect(service.relaunch(key)).rejects.toMatchObject({ kind })
    expect(launched).toEqual([])
  })

  it('refuses a plain container, which cannot be recreated', async () => {
    const { service, launched } = setup()
    const plain = (await service.overview()).groups.find(group => group.kind === 'container')

    await expect(service.relaunch(plain?.key ?? '')).rejects.toMatchObject({ kind: 'invalid_input' })
    expect(launched).toEqual([])
  })

  it('stops one stack, without directory, skipping stopped containers', async () => {
    const { service, launched } = setup()
    const command = 'docker stop \'shop-db-1\' \'shop-web-1\''

    await expect(service.stop({ key: 'compose:shop:/dev/shop' })).resolves.toEqual({ url: `warp://tab_config/${stopStem(command)}` })
    expect(launched).toEqual([{ stem: stopStem(command), name: 'Hangar: stop shop', directory: null, commands: [command] }])
  })

  it('stops one container of a stack', async () => {
    const { service, launched } = setup()

    await service.stop({ key: 'compose:shop:/dev/shop', container: 'bbbbbbbbbbbb' })

    expect(launched[0]).toMatchObject({ name: 'Hangar: stop shop-db-1', commands: ['docker stop \'shop-db-1\''] })
  })

  it('stops everything except Hangar itself', async () => {
    const { service, launched } = setup()

    await service.stop({})

    expect(launched[0]).toMatchObject({ name: 'Hangar: stop everything', commands: ['docker stop \'cache\' \'shop-db-1\' \'shop-web-1\''] })
  })

  it.each([
    ['Hangar’s own stack', { key: 'compose:hangar:/dev/hangar' }, 'invalid_input'],
    ['a stopped stack', { key: 'compose:tl-develop:/dev/tl' }, 'invalid_input'],
    ['a stopped container', { key: 'compose:shop:/dev/shop', container: 'dddddddddddd' }, 'invalid_input'],
    ['an unknown stack', { key: 'compose:nope:/dev/nope' }, 'not_found'],
  ])('refuses to stop %s', async (_, input, kind) => {
    const { service, launched } = setup()

    await expect(service.stop(input)).rejects.toMatchObject({ kind })
    expect(launched).toEqual([])
  })

  it('builds a safe tab config name from the key', () => {
    expect(runtimeStem('compose:a:/dev/a')).toMatch(/^hangar_rt[a-f0-9]{16}$/)
  })
})
