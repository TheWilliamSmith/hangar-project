export const RUNTIME_KINDS = ['compose', 'devcontainer', 'container'] as const

export type RuntimeKind = (typeof RUNTIME_KINDS)[number]

export const CONTAINER_STATES = ['created', 'restarting', 'running', 'removing', 'paused', 'exited', 'dead'] as const

export type ContainerState = (typeof CONTAINER_STATES)[number]

export type ContainerHealth = 'healthy' | 'unhealthy' | 'starting'

export interface RuntimePort {
  publicPort: number
  privatePort: number
  protocol: 'tcp' | 'udp' | 'sctp'
}

export interface RuntimeContainer {
  id: string
  name: string
  image: string
  service: string | null
  state: ContainerState
  status: string
  health: ContainerHealth | null
  ports: RuntimePort[]
  createdAt: string
}

export interface RuntimeGroup {
  key: string
  kind: RuntimeKind
  name: string
  folder: string | null
  projectId: string | null
  running: boolean
  relaunchable: boolean
  self: boolean
  containers: RuntimeContainer[]
}

export interface RuntimeOverview {
  available: boolean
  message: string | null
  checkedAt: string
  groups: RuntimeGroup[]
}
