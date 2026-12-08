import { describe, expect, it } from 'vitest'
import { defaultSelection, filterScanTree, selectedItems, summarizeScan, toggleSelection } from '../../../../app/utils/workspace/scan'
import { scanNode } from '../../fixtures'

describe('scan utils', () => {
  const api = scanNode('/dev/group/api')
  const web = scanNode('/dev/group/web', { existingId: 'web-id' })
  const group = scanNode('/dev/group', { markers: [] }, [api, web])
  const solo = scanNode('/dev/solo')
  const nodes = [group, solo]

  it('summarizes the scan', () => {
    expect(summarizeScan(nodes)).toEqual({ found: 4, available: 3, existing: 1 })
  })

  it('selects every folder that is not in Hangar yet', () => {
    expect([...defaultSelection(nodes)]).toEqual(['/dev/group', '/dev/group/api', '/dev/solo'])
  })

  it('toggles a group with its descendants', () => {
    const cleared = toggleSelection(defaultSelection(nodes), group, false)

    expect([...cleared]).toEqual(['/dev/solo'])
    expect([...toggleSelection(cleared, group, true)].sort()).toEqual(['/dev/group', '/dev/group/api', '/dev/solo'])
  })

  it('toggles a single project without touching its group', () => {
    expect([...toggleSelection(defaultSelection(nodes), api, false)]).toEqual(['/dev/group', '/dev/solo'])
  })

  it('returns the selected folders in tree order and ignores existing ones', () => {
    const selection = new Set(['/dev/solo', '/dev/group/web', '/dev/group/api'])

    expect(selectedItems(nodes, selection)).toEqual([
      { name: 'api', path: '/dev/group/api' },
      { name: 'solo', path: '/dev/solo' },
    ])
  })

  it('keeps the whole tree when showing all folders', () => {
    expect(filterScanTree(nodes, 'all')).toBe(nodes)
  })

  it('keeps folders not in Hangar yet with the ancestors needed to reach them', () => {
    const imported = scanNode('/dev/imported', { existingId: 'imported-id' })
    const parent = scanNode('/dev/parent', { markers: [], existingId: 'parent-id' }, [scanNode('/dev/parent/new'), scanNode('/dev/parent/old', { existingId: 'old-id' })])

    const result = filterScanTree([group, imported, parent, solo], 'pending')

    expect(result.map(node => [node.path, node.children.map(child => child.path)])).toEqual([
      ['/dev/group', ['/dev/group/api']],
      ['/dev/parent', ['/dev/parent/new']],
      ['/dev/solo', []],
    ])
  })
})
