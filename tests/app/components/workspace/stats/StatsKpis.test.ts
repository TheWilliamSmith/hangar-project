import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import StatsKpis from '../../../../../app/components/workspace/stats/StatsKpis.vue'
import { statsReport } from '../../../fixtures'

describe('StatsKpis', () => {
  it('shows the four headline numbers in order', async () => {
    const wrapper = await mountSuspended(StatsKpis, {
      props: { stats: statsReport(), counts: { active: 2, recent: 0, dormant: 1, dead: 1 }, range: '30d' },
    })

    const cards = wrapper.findAllComponents({ name: 'StatCard' })
    expect(cards.map(card => card.props('label'))).toEqual(['Commits', 'Projects with commits', 'Opened from Hangar', 'Dead projects'])
    expect(cards.map(card => card.props('value'))).toEqual([10, 2, 1, 1])
    expect(cards[0]?.props('delta')).toBe(100)
    expect(cards[1]?.props('delta')).toBeNull()
    expect(cards[3]?.props('hint')).toBe('25% idle for 6+ months')
  })
})
