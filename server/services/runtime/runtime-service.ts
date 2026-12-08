import { createHash } from 'node:crypto'
import { basename, dirname, join } from 'node:path'
import { commandTextSchema } from '../../../shared/schemas/run'
import type { StopInput } from '../../../shared/schemas/runtime'
import type { RuntimeContainer, RuntimeOverview } from '../../../shared/types/runtime'
import { isActiveContainer } from '../../../shared/utils/runtime'
import { DomainError } from '../../errors/domain-error'
import { shellQuote } from '../../lib/shell'
import type { PathValidator, ProjectRepository } from '../../types/project'
import type { WarpLauncher } from '../../types/run'
import type { DockerClient, RuntimeService } from '../../types/runtime'
import { devContainerLink } from '../launch/deep-links'
import { groupContainers, toRuntimeGroup, type ComposeSource, type DockerGroup } from './runtime-mapper'

const STEM_HASH_LENGTH = 16
const CONTAINER_NAME = /^[A-Za-z0-9][\w.-]*$/
const SELF_MESSAGE = 'Hangar runs in this stack: stop it from a terminal'

function hashedStem(prefix: string, value: string): string {
  return `hangar_${prefix}${createHash('sha256').update(value).digest('hex').slice(0, STEM_HASH_LENGTH)}`
}

export function runtimeStem(key: string): string {
  return hashedStem('rt', key)
}

export function stopStem(command: string): string {
  return hashedStem('stop', command)
}

function stopName(container: RuntimeContainer): string {
  return CONTAINER_NAME.test(container.name) ? container.name : container.id
}

function checkedCommand(command: string, refusal: string): string {
  const checked = commandTextSchema.safeParse(command)
  if (!checked.success) {
    throw new DomainError('invalid_input', refusal)
  }
  return checked.data
}

export function createRuntimeService(
  repository: ProjectRepository,
  paths: PathValidator,
  docker: DockerClient,
  warp: WarpLauncher,
  selfId = '',
  now: () => Date = () => new Date(),
): RuntimeService {
  async function groups(): Promise<DockerGroup[]> {
    const [records, containers] = await Promise.all([repository.findAll(), docker.listContainers()])
    return groupContainers(containers, records.map(record => ({ id: record.id, path: record.path })), selfId)
  }

  async function groupOf(key: string): Promise<DockerGroup> {
    const group = (await groups()).find(entry => entry.key === key)
    if (!group) {
      throw new DomainError('not_found', 'Docker no longer knows this project')
    }
    return group
  }

  async function stopTargets({ key, container }: StopInput): Promise<{ name: string, containers: RuntimeContainer[] }> {
    if (key === undefined) {
      const stoppable = (await groups()).filter(group => group.running && !group.self)
      return { name: 'everything', containers: stoppable.flatMap(group => group.containers.filter(isActiveContainer)) }
    }
    const group = await groupOf(key)
    if (group.self) {
      throw new DomainError('invalid_input', SELF_MESSAGE)
    }
    const active = group.containers.filter(isActiveContainer)
    if (container === undefined) {
      return { name: group.name, containers: active }
    }
    const target = active.filter(entry => entry.id === container)
    return { name: target[0] ? stopName(target[0]) : group.name, containers: target }
  }

  async function composeCommand({ project, files }: ComposeSource): Promise<string> {
    const resolved = await Promise.all(files.map(async file => join(await paths.resolve(dirname(file)), basename(file))))
    const command = ['docker compose', `-p ${shellQuote(project)}`, ...resolved.map(file => `-f ${shellQuote(file)}`), 'up -d'].join(' ')
    return checkedCommand(command, 'This compose project cannot be relaunched safely')
  }

  return {
    async overview(): Promise<RuntimeOverview> {
      const checkedAt = now().toISOString()
      try {
        return { available: true, message: null, checkedAt, groups: (await groups()).map(toRuntimeGroup) }
      }
      catch (error) {
        if (error instanceof DomainError && error.kind === 'unavailable') {
          return { available: false, message: error.message, checkedAt, groups: [] }
        }
        throw error
      }
    },

    async relaunch(key: string) {
      const group = await groupOf(key)
      if (!group.relaunchable || !group.folder) {
        throw new DomainError('invalid_input', 'Only stopped compose projects and dev containers can be relaunched')
      }
      const directory = await paths.resolve(group.folder)
      if (group.kind === 'devcontainer' || !group.compose) {
        return { url: devContainerLink(group.folder) }
      }
      return warp.launch({
        stem: runtimeStem(key),
        name: `Hangar: ${group.name}`,
        directory,
        commands: [await composeCommand(group.compose)],
      })
    },

    async stop(input: StopInput) {
      const { name, containers } = await stopTargets(input)
      if (!containers.length) {
        throw new DomainError('invalid_input', 'Nothing is running there anymore')
      }
      const command = checkedCommand(`docker stop ${containers.map(entry => shellQuote(stopName(entry))).join(' ')}`, 'These containers cannot be stopped safely')
      return warp.launch({ stem: stopStem(command), name: `Hangar: stop ${name}`, directory: null, commands: [command] })
    },
  }
}
