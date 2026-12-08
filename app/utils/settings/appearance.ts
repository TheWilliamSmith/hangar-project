export const DENSITIES = ['comfortable', 'compact'] as const

export type Density = (typeof DENSITIES)[number]

export const MOTIONS = ['full', 'reduced', 'off'] as const

export type Motion = (typeof MOTIONS)[number]

export const DATE_STYLES = ['relative', 'absolute'] as const

export type DateStyle = (typeof DATE_STYLES)[number]
