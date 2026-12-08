import { describe, expect, it } from 'vitest'
import { canStop, containerTone, groupsOf, groupTone, portLabel, portUrl, runtimeSummary, upCount } from '../../../../app/utils/workspace/runtime'
import type { RuntimeContainer, RuntimeGroup } from '../../../../shared/types/runtime'

function container(overrides: Partial<RuntimeContainer> = {}): RuntimeContainer {
  return {
    id: 'abc',
    name: 'api-web-1',
    image: 'node:24',
    service: 'web',
    state: 'running',
    status: 'Up 2 hours',
    health: null,
    ports: [],
    createdAt: '2026-12-07T10:00:00.000Z',
    ...overrides,
  }
}

function group(overrides: Partial<RuntimeGroup> = {}): RuntimeGroup {
  return {
    key: 'compose:api:/dev/api',
    kind: 'compose',
    name: 'api',
    folder: '/dev/api',
    projectId: 'api',
    running: true,
    relaunchable: false,
    self: false,
    containers: [container()],
    ...overrides,
  }
}

describe('runtime tones', () => {
  it('reads containers and groups', () => {
    expect(containerTone(container())).toBe('up')
    expect(containerTone(container({ health: 'unhealthy' }))).toBe('warn')
    expect(containerTone(container({ state: 'restarting' }))).toBe('warn')
    expect(containerTone(container({ state: 'exited' }))).toBe('down')
    expect(groupTone(group({ containers: [container(), container({ state: 'exited' })] }))).toBe('up')
    expect(groupTone(group({ containers: [container(), container({ state: 'restarting' })] }))).toBe('warn')
    expect(groupTone(group({ running: false }))).toBe('down')
  })
})

describe('groupsOf', () => {
  it('splits running and stopped groups, the latest stopped first', () => {
    const running = group({ key: 'a' })
    const older = group({ key: 'b', running: false, containers: [container({ createdAt: '2026-11-01T00:00:00.000Z' })] })
    const newer = group({ key: 'c', running: false, containers: [container({ createdAt: '2026-12-01T00:00:00.000Z' })] })

    expect(groupsOf([running, older, newer], 'running').map(entry => entry.key)).toEqual(['a'])
    expect(groupsOf([running, older, newer], 'stopped').map(entry => entry.key)).toEqual(['c', 'b'])
  })
})

describe('runtimeSummary', () => {
  it('counts stacks, containers up and matched projects', () => {
    expect(runtimeSummary([
      group({ key: 'a', containers: [container(), container({ state: 'exited' })] }),
      group({ key: 'b', projectId: 'api' }),
      group({ key: 'c', projectId: null }),
      group({ key: 'd', running: false }),
      group({ key: 'e', self: true }),
    ])).toEqual({ running: 4, stopped: 1, containers: 4, projects: 1, stoppable: 3 })
  })
})

describe('canStop', () => {
  it('stops running groups and active containers, never Hangar itself', () => {
    expect(canStop(group())).toBe(true)
    expect(canStop(group({ running: false }))).toBe(false)
    expect(canStop(group({ self: true }))).toBe(false)
    expect(canStop(group(), container({ state: 'restarting' }))).toBe(true)
    expect(canStop(group(), container({ state: 'exited' }))).toBe(false)
  })
})

describe('labels', () => {
  it('formats the up count and ports', () => {
    expect(upCount(group({ containers: [container(), container({ state: 'exited' })] }))).toBe('1/2 up')
    expect(portLabel({ publicPort: 3000, privatePort: 3000, protocol: 'tcp' })).toBe(':3000')
    expect(portLabel({ publicPort: 55001, privatePort: 5432, protocol: 'tcp' })).toBe(':55001 → 5432')
    expect(portUrl({ publicPort: 3000, privatePort: 3000, protocol: 'tcp' })).toBe('http://localhost:3000')
    expect(portUrl({ publicPort: 53, privatePort: 53, protocol: 'udp' })).toBeNull()
  })
})
