import { basename } from 'node:path'
import { z } from '../../../shared/schemas/zod'
import { CONTAINER_STATES, type ContainerHealth, type RuntimeContainer, type RuntimeGroup, type RuntimePort } from '../../../shared/types/runtime'
import { isActiveContainer } from '../../../shared/utils/runtime'
import { isInside } from '../security/path-validator'

const LABELS = {
  composeProject: 'com.docker.compose.project',
  composeDirectory: 'com.docker.compose.project.working_dir',
  composeFiles: 'com.docker.compose.project.config_files',
  composeService: 'com.docker.compose.service',
  devcontainerFolder: 'devcontainer.local_folder',
}

const TEXT_MAX_LENGTH = 200
const SHORT_ID_LENGTH = 12
const COMPOSE_PROJECT = /^[a-z0-9][a-z0-9_-]*$/
const HEALTH = /\((healthy|unhealthy|health: starting)\)/

const text = z.string().transform(value => value.slice(0, TEXT_MAX_LENGTH)).catch('')

const dockerContainerSchema = z.object({
  Id: z.string().regex(/^[a-f0-9]{12,64}$/),
  Names: z.array(z.string()).catch([]),
  Image: text,
  State: z.enum(CONTAINER_STATES).catch('dead'),
  Status: text,
  Created: z.number().int().nonnegative().catch(0),
  Ports: z.array(z.object({
    PrivatePort: z.number().int(),
    PublicPort: z.number().int().optional(),
    Type: z.enum(['tcp', 'udp', 'sctp']).catch('tcp'),
  })).catch([]),
  Labels: z.record(z.string(), z.string()).nullable().catch(null),
})

export interface ComposeSource {
  project: string
  files: string[]
}

export interface DockerGroup extends RuntimeGroup {
  compose: ComposeSource | null
}

interface ParsedContainer {
  container: RuntimeContainer
  compose: (ComposeSource & { directory: string }) | null
  devcontainer: string | null
}

interface ProjectPath {
  id: string
  path: string
}

function absolute(value: string | undefined): string | null {
  return value?.startsWith('/') && !value.split('/').includes('..') ? value : null
}

function healthOf(status: string): ContainerHealth | null {
  const match = HEALTH.exec(status)?.[1]
  if (!match) {
    return null
  }
  return match === 'health: starting' ? 'starting' : match as ContainerHealth
}

function portsOf(ports: z.infer<typeof dockerContainerSchema>['Ports']): RuntimePort[] {
  const unique = new Map<string, RuntimePort>()
  for (const port of ports) {
    if (port.PublicPort !== undefined) {
      unique.set(`${port.PublicPort}/${port.Type}`, { publicPort: port.PublicPort, privatePort: port.PrivatePort, protocol: port.Type })
    }
  }
  return [...unique.values()].sort((a, b) => a.publicPort - b.publicPort)
}

function composeOf(labels: Record<string, string>): ParsedContainer['compose'] {
  const project = labels[LABELS.composeProject]
  const directory = absolute(labels[LABELS.composeDirectory])
  if (!project || !directory || !COMPOSE_PROJECT.test(project)) {
    return null
  }
  const files = (labels[LABELS.composeFiles] ?? '').split(',').map(file => file.trim()).filter(Boolean)
  return { project, directory, files: files.every(file => absolute(file)) ? files : [] }
}

export function parseContainer(raw: unknown): ParsedContainer | null {
  const parsed = dockerContainerSchema.safeParse(raw)
  if (!parsed.success) {
    return null
  }
  const item = parsed.data
  const labels = item.Labels ?? {}
  return {
    container: {
      id: item.Id.slice(0, SHORT_ID_LENGTH),
      name: (item.Names[0] ?? item.Id.slice(0, SHORT_ID_LENGTH)).replace(/^\//, '').slice(0, TEXT_MAX_LENGTH),
      image: item.Image,
      service: labels[LABELS.composeService]?.slice(0, TEXT_MAX_LENGTH) ?? null,
      state: item.State,
      status: item.Status,
      health: healthOf(item.Status),
      ports: portsOf(item.Ports),
      createdAt: new Date(item.Created * 1000).toISOString(),
    },
    compose: composeOf(labels),
    devcontainer: absolute(labels[LABELS.devcontainerFolder]),
  }
}

export function projectOf(folder: string | null, projects: ProjectPath[]): string | null {
  if (!folder) {
    return null
  }
  const owners = projects.filter(project => folder === project.path || isInside(folder, project.path))
  return owners.sort((a, b) => b.path.length - a.path.length)[0]?.id ?? null
}

function identity(entry: ParsedContainer): Pick<DockerGroup, 'key' | 'kind' | 'name' | 'folder' | 'compose'> {
  if (entry.devcontainer) {
    return { key: `devcontainer:${entry.devcontainer}`, kind: 'devcontainer', name: basename(entry.devcontainer), folder: entry.devcontainer, compose: null }
  }
  if (entry.compose) {
    const { project, directory, files } = entry.compose
    return { key: `compose:${project}:${directory}`, kind: 'compose', name: project, folder: directory, compose: { project, files } }
  }
  return { key: `container:${entry.container.id}`, kind: 'container', name: entry.container.name, folder: null, compose: null }
}

export function groupContainers(raw: unknown[], projects: ProjectPath[], selfId = ''): DockerGroup[] {
  const groups = new Map<string, DockerGroup>()
  for (const entry of raw.map(parseContainer)) {
    if (!entry) {
      continue
    }
    const base = identity(entry)
    const group = groups.get(base.key) ?? {
      ...base,
      projectId: projectOf(base.folder, projects),
      running: false,
      relaunchable: false,
      self: false,
      containers: [],
    }
    group.containers.push(entry.container)
    group.self ||= selfId !== '' && entry.container.id === selfId.slice(0, SHORT_ID_LENGTH)
    group.running = group.containers.some(isActiveContainer)
    group.relaunchable = !group.running && group.kind !== 'container'
    groups.set(base.key, group)
  }
  return [...groups.values()]
    .map(group => ({ ...group, containers: group.containers.sort((a, b) => a.name.localeCompare(b.name)) }))
    .sort((a, b) => Number(b.running) - Number(a.running) || a.name.localeCompare(b.name))
}

export function toRuntimeGroup({ compose: _compose, ...group }: DockerGroup): RuntimeGroup {
  return group
}
