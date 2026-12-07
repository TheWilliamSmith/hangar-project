import { plannedRunCommands } from '../../shared/utils/run'
import { DomainError } from '../errors/domain-error'
import { parseRunCommands } from '../mappers/project'
import type { MakefileReader } from '../types/details'
import type { PathValidator, ProjectRepository } from '../types/project'
import type { RunDetector, RunService, TabConfigWriter } from '../types/run'
import { renderTabConfig } from './tab-config'

const PARAMETER_MARK = '{{'

export function tabConfigStem(id: string): string {
  return `hangar_${id.toLowerCase()}`
}

export function createRunService(
  repository: ProjectRepository,
  paths: PathValidator,
  detector: RunDetector,
  makefiles: MakefileReader,
  writer: TabConfigWriter,
  now: () => Date = () => new Date(),
): RunService {
  async function makeCommands(directory: string, target: string): Promise<string[]> {
    const makefile = await makefiles.read(directory)
    if (!makefile?.targets.some(entry => entry.name === target)) {
      throw new DomainError('invalid_input', `The Makefile has no "${target}" target`)
    }
    return [`make ${target}`]
  }

  async function plannedCommands(directory: string, saved: string): Promise<string[]> {
    const custom = parseRunCommands(saved)
    return plannedRunCommands(custom, custom.length ? [] : await detector.detect(directory))
  }

  return {
    async run(id: string, target?: string) {
      const project = await repository.findById(id)
      if (!project) {
        throw new DomainError('not_found', 'Project not found')
      }
      const directory = await paths.resolve(project.path)
      if (directory.includes(PARAMETER_MARK)) {
        throw new DomainError('invalid_path', 'Warp cannot run a project whose folder contains "{{"')
      }
      const commands = target === undefined ? await plannedCommands(directory, project.runCommands) : await makeCommands(directory, target)
      if (!commands.length) {
        throw new DomainError('invalid_input', `No command to run ${project.name}: add one on its page`)
      }
      const stem = tabConfigStem(project.id)
      await writer.write(stem, renderTabConfig({ name: `Hangar: ${project.name}`, directory, commands }))
      await repository.markOpened(project.id, now())
      return { url: `warp://tab_config/${encodeURIComponent(stem)}` }
    },
  }
}
