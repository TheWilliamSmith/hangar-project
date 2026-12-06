import type { Project, ProjectNode } from '../../shared/types/project'

export function project(overrides: Partial<Project> = {}): Project {
  return {
    id: 'hangar',
    name: 'hangar',
    path: '/Users/dev/hangar',
    parentId: null,
    pinned: false,
    tags: [],
    lastOpenedAt: null,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  }
}

export function node(overrides: Partial<Project> = {}, children: ProjectNode[] = []): ProjectNode {
  return { ...project(overrides), children }
}
