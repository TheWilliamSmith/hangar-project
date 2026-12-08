import type { ConfigFile, ConfigProject } from '../../../shared/schemas/config'
import { CONFIG_APP, CONFIG_VERSION } from '../../../shared/types/config'
import type { Project } from '../../../shared/types/project'
import type { ImportSkip } from '../../../shared/types/scan'
import { DomainError } from '../../errors/domain-error'
import { toProject } from '../../mappers/project'
import type { ConfigService, ConfigStep } from '../../types/config'
import type { PathValidator, ProjectRepository, ProjectService } from '../../types/project'
import type { SettingsService } from '../../types/settings'
import { isInside } from '../security/path-validator'

const OUTSIDE_GROUP = 'Project folder must be inside its group folder'

function depthOf(path: string): number {
  return path.split('/').length
}

function toConfigProject(project: Project, paths: Map<string, string>): ConfigProject {
  return {
    name: project.name,
    path: project.path,
    parentPath: project.parentId ? paths.get(project.parentId) ?? null : null,
    pinned: project.pinned,
    hideChanges: project.hideChanges,
    archived: project.archivedAt !== null,
    tags: project.tags,
    links: project.links,
    runCommands: project.runCommands,
    notes: project.notes,
  }
}

function skip(error: unknown, path: string): ImportSkip {
  if (!(error instanceof DomainError)) {
    throw error
  }
  return { path, reason: error.message }
}

export function createConfigService(
  repository: ProjectRepository,
  projects: ProjectService,
  paths: PathValidator,
  settings: SettingsService,
  now: () => Date = () => new Date(),
): ConfigService {
  async function knownPaths(): Promise<Map<string, string>> {
    const records = await repository.findAll()
    return new Map(records.map(record => [record.path, record.id]))
  }

  function parentOf(project: ConfigProject, resolved: Map<string, string>, known: Map<string, string>): string | null {
    if (project.parentPath === null) {
      return null
    }
    if (!isInside(project.path, project.parentPath)) {
      throw new DomainError('invalid_parent', OUTSIDE_GROUP)
    }
    const parentPath = resolved.get(project.parentPath) ?? (known.has(project.parentPath) ? project.parentPath : null)
    if (parentPath === null) {
      throw new DomainError('invalid_parent', `Its group ${project.parentPath} is not imported`)
    }
    return parentPath
  }

  async function plan(items: ConfigProject[], known: Map<string, string>): Promise<{ steps: ConfigStep[], skipped: ImportSkip[] }> {
    const steps: ConfigStep[] = []
    const skipped: ImportSkip[] = []
    const resolved = new Map<string, string>()
    for (const project of [...items].sort((a, b) => depthOf(a.path) - depthOf(b.path))) {
      try {
        const path = await paths.resolve(project.path)
        if (steps.some(step => step.path === path)) {
          throw new DomainError('path_taken', 'Another project of the file uses the same folder')
        }
        const parentPath = parentOf(project, resolved, known)
        if (parentPath !== null && !isInside(path, parentPath)) {
          throw new DomainError('invalid_parent', OUTSIDE_GROUP)
        }
        resolved.set(project.path, path)
        steps.push({ project, path, parentPath, existingId: known.get(path) ?? null })
      }
      catch (error) {
        skipped.push(skip(error, project.path))
      }
    }
    return { steps, skipped }
  }

  async function applyStep(step: ConfigStep, ids: Map<string, string>): Promise<Project> {
    const parentId = step.parentPath === null ? null : ids.get(step.parentPath)
    if (parentId === undefined) {
      throw new DomainError('invalid_parent', `Its group ${step.parentPath} was not imported`)
    }
    const { name, pinned, hideChanges, archived, tags, links, runCommands, notes } = step.project
    const id = step.existingId ?? (await projects.create({ name, path: step.path, parentId, pinned, tags })).id
    return projects.update(id, { name, parentId, pinned, hideChanges, archived, tags, links, runCommands, notes })
  }

  return {
    async export() {
      const all = (await repository.findAll()).map(toProject)
      const byId = new Map(all.map(project => [project.id, project.path]))
      return {
        app: CONFIG_APP,
        version: CONFIG_VERSION,
        exportedAt: now().toISOString(),
        settings: await settings.get(),
        projects: all.map(project => toConfigProject(project, byId)).sort((a, b) => a.path.localeCompare(b.path)),
      } satisfies ConfigFile
    },

    async import({ config, apply }) {
      const known = await knownPaths()
      const { steps, skipped } = await plan(config.projects, known)
      const created = steps.filter(step => step.existingId === null).length
      if (!apply) {
        return { created, updated: steps.length - created, skipped, applied: false }
      }
      const result = { created: 0, updated: 0, skipped, applied: true }
      for (const step of steps) {
        try {
          const project = await applyStep(step, known)
          known.set(project.path, project.id)
          result[step.existingId === null ? 'created' : 'updated'] += 1
        }
        catch (error) {
          skipped.push(skip(error, step.project.path))
        }
      }
      await settings.update(config.settings)
      return result
    },
  }
}
