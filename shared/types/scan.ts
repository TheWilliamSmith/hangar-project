export type ProjectMarker = 'git' | 'node'

export interface ScanNode {
  name: string
  path: string
  markers: ProjectMarker[]
  existingId: string | null
  children: ScanNode[]
}

export interface ScanResult {
  root: string
  nodes: ScanNode[]
  truncated: boolean
}

export interface ImportSkip {
  path: string
  reason: string
}

export interface ImportResult {
  created: number
  skipped: ImportSkip[]
}
