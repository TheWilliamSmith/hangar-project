import type { Project, ProjectNode } from '../../shared/types/project'
import type { ScanNode } from '../../shared/types/scan'
import type { ProjectActivity, ProjectStats } from '../../shared/types/stats'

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
    notes: '',
    notesUpdatedAt: null,
    archivedAt: null,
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

export function activity(projectId: string, overrides: Partial<ProjectActivity> = {}): ProjectActivity {
  return {
    projectId,
    commits: 0,
    previousCommits: 0,
    tracked: true,
    lastCommitAt: null,
    lastActivityAt: null,
    status: 'active',
    ...overrides,
  }
}

export function statsReport(overrides: Partial<ProjectStats> = {}): ProjectStats {
  return {
    range: '30d',
    bucket: 'day',
    generatedAt: '2026-12-08T10:00:00.000Z',
    timeline: [{ start: '2026-12-07', commits: 4, activeProjects: 2 }, { start: '2026-12-08', commits: 6, activeProjects: 1 }],
    totals: { commits: 10, previousCommits: 5, committedProjects: 2, previousCommittedProjects: 0, opened: 1, tracked: 4, projects: 4 },
    projects: [],
    topSeries: [],
    otherValues: [],
    punchcard: [],
    recent: [],
    ...overrides,
  }
}
