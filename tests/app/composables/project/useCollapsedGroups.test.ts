import { beforeEach, describe, expect, it } from 'vitest'
import { useCollapsedGroups } from '../../../../app/composables/project/useCollapsedGroups'

describe('useCollapsedGroups', () => {
  beforeEach(() => {
    useCollapsedGroups().expandAll()
  })

  it('toggles a single group', () => {
    const groups = useCollapsedGroups()

    groups.toggle('a')
    expect([...groups.collapsed.value]).toEqual(['a'])
    groups.toggle('a')
    expect([...groups.collapsed.value]).toEqual([])
  })

  it('collapses every given group and expands them all again', () => {
    const groups = useCollapsedGroups()
    groups.toggle('a')

    groups.collapseAll(['a', 'b', 'c'])
    expect([...groups.collapsed.value]).toEqual(['a', 'b', 'c'])

    groups.expandAll()
    expect([...groups.collapsed.value]).toEqual([])
  })
})
