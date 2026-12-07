import type { ScanNode } from '../../shared/types/scan'
import { flattenNodes } from './tree'

export interface ScanSummary {
  found: number
  available: number
  existing: number
}

export const SCAN_FILTERS = ['pending', 'all'] as const

export type ScanFilter = (typeof SCAN_FILTERS)[number]

export interface ImportItem {
  name: string
  path: string
}

function isAvailable(node: ScanNode): boolean {
  return node.existingId === null
}

export function summarizeScan(nodes: ScanNode[]): ScanSummary {
  const all = flattenNodes(nodes)
  const available = all.filter(isAvailable).length
  return { found: all.length, available, existing: all.length - available }
}

export function filterScanTree(nodes: ScanNode[], filter: ScanFilter): ScanNode[] {
  if (filter === 'all') {
    return nodes
  }
  return nodes.flatMap((node) => {
    const children = filterScanTree(node.children, filter)
    return isAvailable(node) || children.length > 0 ? [{ ...node, children }] : []
  })
}

export function defaultSelection(nodes: ScanNode[]): Set<string> {
  return new Set(flattenNodes(nodes).filter(isAvailable).map(node => node.path))
}

export function toggleSelection(selection: Set<string>, node: ScanNode, checked: boolean): Set<string> {
  const next = new Set(selection)
  for (const target of flattenNodes([node]).filter(isAvailable)) {
    if (checked) {
      next.add(target.path)
    }
    else {
      next.delete(target.path)
    }
  }
  return next
}

export function selectedItems(nodes: ScanNode[], selection: Set<string>): ImportItem[] {
  return flattenNodes(nodes)
    .filter(node => isAvailable(node) && selection.has(node.path))
    .map(node => ({ name: node.name, path: node.path }))
}
