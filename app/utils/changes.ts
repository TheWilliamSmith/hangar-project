import type { ChangedFile, FileStatus, ProjectChanges } from '../../shared/types/changes'
import { FILE_STATUSES } from '../../shared/types/changes'
import type { ProjectNode } from '../../shared/types/project'
import { flattenProjects } from './projects'

export const FILE_STATUS_META: Record<FileStatus, { letter: string, label: string }> = {
  added: { letter: 'A', label: 'Added' },
  modified: { letter: 'M', label: 'Modified' },
  deleted: { letter: 'D', label: 'Deleted' },
  untracked: { letter: 'U', label: 'Untracked' },
}

export interface ChangesEntry {
  project: ProjectNode
  changes: ProjectChanges
}

export interface ChangesView {
  entries: ChangesEntry[]
  hiddenCount: number
}

export interface ChangesSummary {
  projects: number
  files: number
  unpushed: number
}

export function changesView(projects: ProjectNode[], changes: ProjectChanges[], showHidden: boolean): ChangesView {
  const byId = new Map(flattenProjects(projects).map(project => [project.id, project]))
  const all = changes
    .flatMap((item) => {
      const project = byId.get(item.projectId)
      return project ? [{ project, changes: item }] : []
    })
    .sort((a, b) => a.project.name.localeCompare(b.project.name))
  const hiddenCount = all.filter(entry => entry.project.hideChanges).length
  return { entries: showHidden ? all : all.filter(entry => !entry.project.hideChanges), hiddenCount }
}

export function changesSummary(entries: ChangesEntry[]): ChangesSummary {
  return {
    projects: entries.length,
    files: entries.reduce((sum, entry) => sum + entry.changes.fileCount, 0),
    unpushed: entries.reduce((sum, entry) => sum + entry.changes.unpushedCount, 0),
  }
}

export function statusCounts(files: ChangedFile[]): { status: FileStatus, count: number }[] {
  return FILE_STATUSES
    .map(status => ({ status, count: files.filter(file => file.status === status).length }))
    .filter(item => item.count > 0)
}
