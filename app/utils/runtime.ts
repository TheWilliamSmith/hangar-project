import type { ContainerState, RuntimeContainer, RuntimeGroup, RuntimeKind, RuntimePort } from '../../shared/types/runtime'
import { isActiveContainer } from '../../shared/utils/runtime'

export type RuntimeView = 'running' | 'stopped'

export const RUNTIME_KIND_LABELS: Record<RuntimeKind, string> = {
  compose: 'Docker Compose',
  devcontainer: 'Dev container',
  container: 'Container',
}

export type StateTone = 'up' | 'warn' | 'down'

const STATE_TONES: Record<ContainerState, StateTone> = {
  running: 'up',
  restarting: 'warn',
  paused: 'warn',
  created: 'down',
  removing: 'warn',
  exited: 'down',
  dead: 'down',
}

export interface RuntimeSummary {
  running: number
  stopped: number
  containers: number
  projects: number
  stoppable: number
}

export function containerTone(container: RuntimeContainer): StateTone {
  return container.health === 'unhealthy' ? 'warn' : STATE_TONES[container.state]
}

export function groupTone(group: RuntimeGroup): StateTone {
  if (!group.running) {
    return 'down'
  }
  return group.containers.some(container => containerTone(container) === 'warn') ? 'warn' : 'up'
}

export function groupsOf(groups: RuntimeGroup[], view: RuntimeView): RuntimeGroup[] {
  const shown = groups.filter(group => group.running === (view === 'running'))
  return view === 'running' ? shown : [...shown].sort((a, b) => latestCreation(b) - latestCreation(a))
}

function latestCreation(group: RuntimeGroup): number {
  return Math.max(0, ...group.containers.map(container => Date.parse(container.createdAt)))
}

export function runtimeSummary(groups: RuntimeGroup[]): RuntimeSummary {
  const running = groups.filter(group => group.running)
  return {
    running: running.length,
    stopped: groups.length - running.length,
    containers: running.flatMap(group => group.containers).filter(container => container.state === 'running').length,
    projects: new Set(running.map(group => group.projectId).filter(Boolean)).size,
    stoppable: running.filter(group => !group.self).flatMap(group => group.containers).filter(isActiveContainer).length,
  }
}

export function upCount(group: RuntimeGroup): string {
  const up = group.containers.filter(container => container.state === 'running').length
  return `${up}/${group.containers.length} up`
}

export function portLabel(port: RuntimePort): string {
  return port.publicPort === port.privatePort ? `:${port.publicPort}` : `:${port.publicPort} → ${port.privatePort}`
}

export function portUrl(port: RuntimePort): string | null {
  return port.protocol === 'tcp' ? `http://localhost:${port.publicPort}` : null
}

export function canStop(group: RuntimeGroup, container?: RuntimeContainer): boolean {
  return group.running && !group.self && (container === undefined || isActiveContainer(container))
}
