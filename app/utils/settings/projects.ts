export const PROJECT_SORTS = ['name', 'opened', 'created'] as const

export type ProjectSort = (typeof PROJECT_SORTS)[number]

export const SORT_LABELS: Record<ProjectSort, string> = {
  name: 'alphabetical',
  opened: 'last opened first',
  created: 'recently added first',
}

export const PROJECT_DETAILS = ['path', 'branch', 'stack', 'tags', 'opened'] as const

export type ProjectDetail = (typeof PROJECT_DETAILS)[number]

export const NAME_ACTIONS = ['vscode', 'warp-tab', 'details'] as const

export type NameAction = (typeof NAME_ACTIONS)[number]
