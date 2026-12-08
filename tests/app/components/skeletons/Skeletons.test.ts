import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import SkeletonChangeCards from '../../../../app/components/skeletons/SkeletonChangeCards.vue'
import SkeletonFacts from '../../../../app/components/skeletons/SkeletonFacts.vue'
import SkeletonProjects from '../../../../app/components/skeletons/SkeletonProjects.vue'
import SkeletonStats from '../../../../app/components/skeletons/SkeletonStats.vue'

describe('skeletons', () => {
  it('mimics table rows and cards, hidden from assistive tech as a busy region', async () => {
    const table = await mountSuspended(SkeletonProjects, { props: { variant: 'table', count: 4 } })
    const cards = await mountSuspended(SkeletonProjects, { props: { variant: 'cards', count: 3 } })

    expect(table.findAll('.row')).toHaveLength(4)
    expect(cards.findAll('.card-skeleton')).toHaveLength(3)
    expect(table.attributes()).toMatchObject({ 'aria-busy': 'true', 'aria-label': 'Loading projects' })
  })

  it('staggers the change cards', async () => {
    const wrapper = await mountSuspended(SkeletonChangeCards)

    expect(wrapper.findAll('.skeleton-card').map(card => card.attributes('style'))).toEqual(['--i: 1;', '--i: 2;', '--i: 3;'])
  })

  it('draws one label and value per fact row', async () => {
    const wrapper = await mountSuspended(SkeletonFacts, { props: { rows: 3 } })

    expect(wrapper.findAll('.label')).toHaveLength(3)
    expect(wrapper.attributes('aria-hidden')).toBe('true')
  })

  it('mimics the stats tiles and charts as a busy region', async () => {
    const wrapper = await mountSuspended(SkeletonStats)

    expect(wrapper.findAll('.tile')).toHaveLength(4)
    expect(wrapper.findAll('.block')).toHaveLength(2)
    expect(wrapper.attributes()).toMatchObject({ 'aria-busy': 'true', 'aria-label': 'Loading stats' })
  })
})
