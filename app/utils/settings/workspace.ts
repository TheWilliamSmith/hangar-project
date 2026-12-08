export const START_PAGES = ['projects', 'changes', 'running', 'stats'] as const

export type StartPage = (typeof START_PAGES)[number]

const START_PATHS: Record<StartPage, string> = {
  projects: '/',
  changes: '/changes',
  running: '/running',
  stats: '/stats',
}

export const CHANGES_FILE_LIMITS = ['four', 'eight', 'all'] as const

export type ChangesFileLimit = (typeof CHANGES_FILE_LIMITS)[number]

const FILE_LIMITS: Record<ChangesFileLimit, number> = {
  four: 4,
  eight: 8,
  all: Number.POSITIVE_INFINITY,
}

export const HIDDEN_CHANGES = ['hidden', 'shown'] as const

export type HiddenChanges = (typeof HIDDEN_CHANGES)[number]

export function startPath(page: StartPage): string {
  return START_PATHS[page]
}

export function startRedirect(path: string, page: StartPage, initial: boolean): string | null {
  const target = startPath(page)
  return initial && path === '/' && target !== '/' ? target : null
}

export function fileLimit(limit: ChangesFileLimit): number {
  return FILE_LIMITS[limit]
}
