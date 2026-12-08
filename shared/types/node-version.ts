export const NODE_VERSION_SOURCES = ['.nvmrc', '.node-version', '.tool-versions', 'volta', 'engines'] as const

export type NodeVersionSource = (typeof NODE_VERSION_SOURCES)[number]

export interface NodeVersionHint {
  source: NodeVersionSource
  version: string
}
