import type { CreateProjectInput, UpdateProjectInput } from '../../../shared/schemas/project'
import type { Project } from '../../../shared/types/project'
import { DomainError } from '../../errors/domain-error'
import { serializeList, serializeTags, toProject, toProjectTree } from '../../mappers/project'
import type { PathValidator, ProjectRecord, ProjectRepository, ProjectService } from '../../types/project'
import { buildDeepLink } from '../launch/deep-links'
import { isInside } from '../security/path-validator'

export function createProjectService(
  repository: ProjectRepository,
  paths: PathValidator,
  now: () => Date = () => new Date(),
): ProjectService {
  async function findOrFail(id: string): Promise<ProjectRecord> {
    const project = await repository.findById(id)
    if (!project) {
      throw new DomainError('not_found', 'Project not found')
    }
    return project
  }

  async function assertPathAvailable(path: string, ownerId: string | null): Promise<void> {
    const existing = await repository.findByPath(path)
    if (existing && existing.id !== ownerId) {
      throw new DomainError('path_taken', 'A project with this path already exists')
    }
  }

  async function resolveParent(parentId: string | null, path: string, self: ProjectRecord | null): Promise<string | null> {
    if (parentId === null) {
      return null
    }
    if (self && parentId === self.id) {
      throw new DomainError('invalid_parent', 'A project cannot be its own group')
    }
    const parent = await repository.findById(parentId)
    if (!parent) {
      throw new DomainError('invalid_parent', 'Group not found')
    }
    if (!isInside(path, parent.path)) {
      throw new DomainError('invalid_parent', 'Project folder must be inside its group folder')
    }
    return parent.id
  }

  async function assertChildrenInside(self: ProjectRecord, path: string): Promise<void> {
    const children = await repository.findChildren(self.id)
    if (children.some(child => !isInside(child.path, path))) {
      throw new DomainError('invalid_path', 'Group folder must contain the folders of its projects')
    }
  }

  return {
    async list() {
      return toProjectTree(await repository.findAll())
    },

    async get(id) {
      return toProject(await findOrFail(id))
    },

    async create(input: CreateProjectInput): Promise<Project> {
      const path = await paths.resolve(input.path)
      await assertPathAvailable(path, null)
      const parentId = await resolveParent(input.parentId, path, null)
      const created = await repository.create({
        name: input.name,
        path,
        parentId,
        pinned: input.pinned,
        hideChanges: false,
        tags: serializeTags(input.tags),
        links: '',
        runCommands: '',
        notes: '',
        notesUpdatedAt: null,
        archivedAt: null,
      })
      return toProject(created)
    },

    async update(id: string, input: UpdateProjectInput): Promise<Project> {
      const current = await findOrFail(id)
      const path = input.path === undefined ? current.path : await paths.resolve(input.path)
      if (path !== current.path) {
        await assertPathAvailable(path, current.id)
        await assertChildrenInside(current, path)
      }
      const parentId = await resolveParent(
        input.parentId === undefined ? current.parentId : input.parentId,
        path,
        current,
      )
      const notesChanged = input.notes !== undefined && input.notes !== current.notes
      const archivedChanged = input.archived !== undefined && input.archived !== (current.archivedAt !== null)
      const updated = await repository.update(id, {
        name: input.name,
        path,
        parentId,
        pinned: input.pinned,
        hideChanges: input.hideChanges,
        tags: input.tags === undefined ? undefined : serializeTags(input.tags),
        links: input.links === undefined ? undefined : serializeList(input.links),
        runCommands: input.runCommands === undefined ? undefined : serializeList(input.runCommands),
        ...(notesChanged ? { notes: input.notes, notesUpdatedAt: input.notes ? now() : null } : {}),
        ...(archivedChanged ? { archivedAt: input.archived ? now() : null } : {}),
      })
      return toProject(updated)
    },

    async remove(id) {
      await findOrFail(id)
      await repository.delete(id)
    },

    async open(id, target, settings) {
      const project = await findOrFail(id)
      await repository.markOpened(project.id, now())
      return { url: buildDeepLink(target, project.path, settings) }
    },
  }
}
