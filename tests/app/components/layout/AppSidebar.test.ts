import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import AppSidebar from '../../../../app/components/layout/AppSidebar.vue'
import { node } from '../../fixtures'

registerEndpoint('/api/projects', () => [node({ id: 'pinned', name: 'pinned', pinned: true })])
registerEndpoint('/api/health', () => ({ status: 'ok', databaseReachable: true, projectsRootReadable: true, folders: {} }))

describe('AppSidebar', () => {
  it('shows labels and lists when expanded', async () => {
    const wrapper = await mountSuspended(AppSidebar, { props: { compact: false } })

    expect(wrapper.find('.brand-name').exists()).toBe(true)
    expect(wrapper.findAll('.nav-item').map(item => item.attributes('title'))).toEqual(['Projects', 'Changes', 'Running', 'Stats', 'Import', 'Settings'])
    expect(wrapper.find('.nav').text()).toContain('Settings')
    expect(wrapper.text()).toContain('Pinned')
    expect(wrapper.find('[role="radiogroup"]').exists()).toBe(false)
    expect(wrapper.find('[aria-label="Collapse sidebar"]').exists()).toBe(true)
  })

  it('keeps only icons when compact', async () => {
    const wrapper = await mountSuspended(AppSidebar, { props: { compact: true } })

    expect(wrapper.find('.sidebar').classes()).toContain('compact')
    expect(wrapper.find('.brand-name').exists()).toBe(false)
    expect(wrapper.find('.nav').text()).toBe('')
    expect(wrapper.find('[data-testid="sidebar-project"]').exists()).toBe(false)
    expect(wrapper.find('.root-card').attributes('title')).toMatch(/^Projects root: /)
  })

  it('asks to toggle from the collapse button', async () => {
    const wrapper = await mountSuspended(AppSidebar, { props: { compact: true } })

    await wrapper.find('[aria-label="Expand sidebar"]').trigger('click')

    expect(wrapper.emitted('toggle')).toEqual([[]])
  })
})
