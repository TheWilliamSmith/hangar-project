import { describe, expect, it } from 'vitest'
import { groupContainers, parseContainer, projectOf, toRuntimeGroup } from '../../../../server/services/runtime/runtime-mapper'
import { composeLabels, dockerContainer } from '../../../helpers/docker'

const projects = [
  { id: 'api', path: '/Users/me/dev/api' },
  { id: 'group', path: '/Users/me/dev' },
  { id: 'apiary', path: '/Users/me/dev/apiary' },
]

describe('parseContainer', () => {
  it('keeps the useful fields, dedupes IPv4 and IPv6 ports and reads the health', () => {
    const parsed = parseContainer(dockerContainer({
      id: 'f'.repeat(64),
      name: 'api-db-1',
      status: 'Up 3 minutes (healthy)',
      ports: [
        { PrivatePort: 5432, PublicPort: 55001, Type: 'tcp', IP: '0.0.0.0' },
        { PrivatePort: 5432, PublicPort: 55001, Type: 'tcp', IP: '::' },
        { PrivatePort: 6379, Type: 'tcp' },
      ],
      labels: composeLabels('api', '/Users/me/dev/api', 'db', ['/Users/me/dev/api/compose.yaml']),
    }))

    expect(parsed?.container).toEqual({
      id: 'ffffffffffff',
      name: 'api-db-1',
      image: 'postgres:16-alpine',
      service: 'db',
      state: 'running',
      status: 'Up 3 minutes (healthy)',
      health: 'healthy',
      ports: [{ publicPort: 55001, privatePort: 5432, protocol: 'tcp' }],
      createdAt: '2025-12-06T05:46:40.000Z',
    })
    expect(parsed?.compose).toEqual({ project: 'api', directory: '/Users/me/dev/api', files: ['/Users/me/dev/api/compose.yaml'] })
  })

  it.each([
    ['starting', 'Up 1 second (health: starting)'],
    ['unhealthy', 'Up 1 hour (unhealthy)'],
  ])('reads the %s health', (health, status) => {
    expect(parseContainer(dockerContainer({ name: 'x', status }))?.container.health).toBe(health)
  })

  it('rejects malformed entries and unsafe labels', () => {
    expect(parseContainer({ Id: 'not-an-id' })).toBeNull()
    expect(parseContainer(null)).toBeNull()
    expect(parseContainer(dockerContainer({ name: 'x', state: 'weird' }))?.container.state).toBe('dead')
    expect(parseContainer(dockerContainer({ name: 'x', labels: composeLabels('Bad Name', '/dev/x', 'a') }))?.compose).toBeNull()
    expect(parseContainer(dockerContainer({ name: 'x', labels: composeLabels('ok', 'relative/dir', 'a') }))?.compose).toBeNull()
    expect(parseContainer(dockerContainer({ name: 'x', labels: composeLabels('ok', '/dev/../etc', 'a') }))?.compose).toBeNull()
    expect(parseContainer(dockerContainer({ name: 'x', labels: composeLabels('ok', '/dev/x', 'a', ['/dev/x/../../c.yml']) }))?.compose?.files).toEqual([])
  })
})

describe('projectOf', () => {
  it('picks the deepest project holding the folder', () => {
    expect(projectOf('/Users/me/dev/api/docker/dev', projects)).toBe('api')
    expect(projectOf('/Users/me/dev/api', projects)).toBe('api')
    expect(projectOf('/Users/me/dev/other', projects)).toBe('group')
    expect(projectOf('/Users/me/dev/apiary', projects)).toBe('apiary')
    expect(projectOf('/elsewhere', projects)).toBeNull()
    expect(projectOf(null, projects)).toBeNull()
  })
})

describe('groupContainers', () => {
  const containers = [
    dockerContainer({ name: 'api-web-1', labels: composeLabels('api', '/Users/me/dev/api', 'web') }),
    dockerContainer({ name: 'api-db-1', state: 'exited', status: 'Exited (0) 2 hours ago', labels: composeLabels('api', '/Users/me/dev/api', 'db') }),
    dockerContainer({ name: 'old-db-1', state: 'exited', status: 'Exited (0) 3 days ago', labels: composeLabels('old', '/Users/me/dev/old', 'db') }),
    dockerContainer({ name: 'naughty_knuth', state: 'exited', labels: { ...composeLabels('x', '/Users/me/dev/api', 'dev'), 'devcontainer.local_folder': '/Users/me/dev/api' } }),
    dockerContainer({ name: 'redis', state: 'exited' }),
    { broken: true },
  ]

  it('groups by compose project, dev container or container, running first', () => {
    const groups = groupContainers(containers, projects)

    expect(groups.map(group => [group.key, group.kind, group.name, group.projectId, group.running, group.relaunchable])).toEqual([
      ['compose:api:/Users/me/dev/api', 'compose', 'api', 'api', true, false],
      ['devcontainer:/Users/me/dev/api', 'devcontainer', 'api', 'api', false, true],
      ['compose:old:/Users/me/dev/old', 'compose', 'old', 'group', false, true],
      [expect.stringMatching(/^container:/), 'container', 'redis', null, false, false],
    ])
    expect(groups[0]?.containers.map(container => container.service)).toEqual(['db', 'web'])
  })

  it('flags the stack Hangar runs in', () => {
    const own = dockerContainer({ id: `abcdefabcdef${'0'.repeat(52)}`, name: 'hangar-app-1', labels: composeLabels('hangar', '/Users/me/dev/hangar', 'app') })
    const groups = groupContainers([...containers, own], projects, 'abcdefabcdef')

    expect(groups.filter(group => group.self).map(group => group.name)).toEqual(['hangar'])
    expect(groupContainers([own], projects).every(group => !group.self)).toBe(true)
  })

  it('hides the compose source from the client', () => {
    const [group] = groupContainers(containers, projects)

    expect(group?.compose).toEqual({ project: 'api', files: [] })
    expect(group && 'compose' in toRuntimeGroup(group)).toBe(false)
  })
})
