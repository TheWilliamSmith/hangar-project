import { describe, expect, it } from 'vitest'
import { visibleNavItems } from '../../../../app/utils/layout/navigation'

describe('navigation utils', () => {
  it('keeps Projects and Settings whatever pages are chosen', () => {
    expect(visibleNavItems([]).map(item => item.label)).toEqual(['Projects', 'Settings'])
  })

  it('lists the chosen pages in menu order', () => {
    expect(visibleNavItems(['stats', 'changes']).map(item => item.label)).toEqual(['Projects', 'Changes', 'Stats', 'Settings'])
  })
})
