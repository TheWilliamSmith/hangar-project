import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import TagChip from '../../../../app/components/project/TagChip.vue'

describe('TagChip', () => {
  it('adds the tag to the filter of the projects page', async () => {
    const wrapper = await mountSuspended(TagChip, { props: { tag: 'api', count: 3 }, route: '/?tags=vue' })

    expect(wrapper.attributes('href')).toBe('/?tags=vue,api')
    expect(wrapper.classes()).not.toContain('active')
    expect(wrapper.text()).toBe('api 3')
    expect(wrapper.attributes('aria-label')).toBe('Show projects tagged api')
  })

  it('removes an active tag from the filter', async () => {
    const wrapper = await mountSuspended(TagChip, { props: { tag: 'vue' }, route: '/?tags=vue,api' })

    expect(wrapper.attributes('href')).toBe('/?tags=api')
    expect(wrapper.classes()).toContain('active')
    expect(wrapper.attributes('aria-label')).toBe('Stop filtering by tag vue')
  })

  it('opens the projects page filtered by the tag from another page', async () => {
    const wrapper = await mountSuspended(TagChip, { props: { tag: 'vue' }, route: '/stats?tags=api' })

    expect(wrapper.attributes('href')).toBe('/?tags=vue')
    expect(wrapper.classes()).not.toContain('active')
  })
})
