export const FILE_STATUSES = ['added', 'modified', 'deleted', 'untracked'] as const

export type FileStatus = (typeof FILE_STATUSES)[number]

export interface ChangedFile {
  path: string
  status: FileStatus
  staged: boolean
}

export interface UnpushedCommit {
  oid: string
  message: string
  date: string
}

export interface RepositoryChanges {
  branch: string | null
  upstream: string | null
  files: ChangedFile[]
  fileCount: number
  unpushed: UnpushedCommit[]
  unpushedCount: number
  behind: number
}

export interface ProjectChanges extends RepositoryChanges {
  projectId: string
}

export interface ChangesSnapshot {
  changes: ProjectChanges[]
  checkedAt: string
}
