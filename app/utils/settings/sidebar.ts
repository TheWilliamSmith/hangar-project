export const RECENT_SIZES = ['hidden', 'five', 'ten'] as const

export type RecentSize = (typeof RECENT_SIZES)[number]

export const PINNED_VISIBILITIES = ['shown', 'hidden'] as const

export type PinnedVisibility = (typeof PINNED_VISIBILITIES)[number]

const RECENT_LIMITS: Record<RecentSize, number> = {
  hidden: 0,
  five: 5,
  ten: 10,
}

export function recentLimit(size: RecentSize): number {
  return RECENT_LIMITS[size]
}

export const SIDEBAR_PAGES = ['changes', 'running', 'stats', 'import'] as const

export type SidebarPage = (typeof SIDEBAR_PAGES)[number]
