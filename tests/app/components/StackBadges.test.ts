import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import StackBadges from '../../../app/components/StackBadges.vue'

describe('StackBadges', () => {
  it('renders nothing without stacks', async () => {
    const wrapper = await mountSuspended(StackBadges, { props: { stacks: [] } })

    expect(wrapper.find('.stack-badges').exists()).toBe(false)
  })

  it('shows up to three badges by default and summarizes the rest', async () => {
    const wrapper = await mountSuspended(StackBadges, { props: { stacks: ['nuxt', 'node', 'typescript', 'prisma', 'docker'] } })

    expect(wrapper.findAll('[data-testid="stack-badge"]').map(badge => badge.text())).toEqual(['Nuxt', 'Node', 'TypeScript'])
    expect(wrapper.find('.stack-more').text()).toBe('+2')
    expect(wrapper.find('.stack-more').attributes('title')).toBe('Prisma, Docker')
  })

  it('marks only the primary stack in the chip variant', async () => {
    const wrapper = await mountSuspended(StackBadges, { props: { stacks: ['nuxt', 'docker'], variant: 'chip' } })

    expect(wrapper.find('.stack-badges').classes()).toContain('chip')
    expect(wrapper.findAll('.stack-dot')).toHaveLength(1)
  })

  it('respects a custom maximum', async () => {
    const wrapper = await mountSuspended(StackBadges, { props: { stacks: ['go', 'docker'], max: 4 } })

    expect(wrapper.findAll('[data-testid="stack-badge"]')).toHaveLength(2)
    expect(wrapper.find('.stack-more').exists()).toBe(false)
  })
})
