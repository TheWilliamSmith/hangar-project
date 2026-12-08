import { beforeEach, describe, expect, it } from 'vitest'
import { useCollapsedGroups } from '../../../../app/composables/ui/useCollapsedGroups'

const COOKIE = 'test-collapsed'

describe('useCollapsedGroups', () => {
  beforeEach(() => {
    useCollapsedGroups(COOKIE).expandAll()
    useCollapsedGroups('test-other').expandAll()
  })

  it('toggles a single group', () => {
    const groups = useCollapsedGroups(COOKIE)

    groups.toggle('a')
    expect([...groups.collapsed.value]).toEqual(['a'])
    groups.toggle('a')
    expect([...groups.collapsed.value]).toEqual([])
  })

  it('collapses every given group and expands them all again', () => {
    const groups = useCollapsedGroups(COOKIE)
    groups.toggle('a')

    groups.collapseAll(['a', 'b', 'c'])
    expect([...groups.collapsed.value]).toEqual(['a', 'b', 'c'])

    groups.expandAll()
    expect([...groups.collapsed.value]).toEqual([])
  })

  it('keeps each list in its own cookie', () => {
    useCollapsedGroups(COOKIE).toggle('a')

    expect([...useCollapsedGroups('test-other').collapsed.value]).toEqual([])
    expect(useCookie(COOKIE).value).toEqual(['a'])
  })
})
