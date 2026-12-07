import type { ContainerState, RuntimeContainer } from '../types/runtime'

const ACTIVE_STATES: ContainerState[] = ['running', 'restarting', 'paused']

export function isActiveContainer(container: RuntimeContainer): boolean {
  return ACTIVE_STATES.includes(container.state)
}
