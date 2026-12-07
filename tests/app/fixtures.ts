import type { Project, ProjectNode } from '../../shared/types/project'
import type { ScanNode } from '../../shared/types/scan'

export function project(overrides: Partial<Project> = {}): Project {
  return {
    id: 'hangar',
    name: 'hangar',
    path: '/Users/dev/hangar',
    parentId: null,
    pinned: false,
    hideChanges: false,
    tags: [],
    links: [],
    runCommands: [],
    lastOpenedAt: null,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  }
}

export function node(overrides: Partial<Project> = {}, children: ProjectNode[] = []): ProjectNode {
  return { ...project(overrides), children }
}

export function scanNode(path: string, overrides: Partial<ScanNode> = {}, children: ScanNode[] = []): ScanNode {
  return {
    name: path.split('/').pop() ?? path,
    path,
    markers: ['git'],
    existingId: null,
    children,
    ...overrides,
  }
}
