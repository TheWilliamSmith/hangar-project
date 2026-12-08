import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import type { VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AppSidebar from '../../../../app/components/layout/AppSidebar.vue'
import { node } from '../../fixtures'

const opened = Array.from({ length: 12 }, (_, index) => node({
  id: `recent-${index}`,
  name: `recent-${index}`,
  path: `/dev/recent-${index}`,
  lastOpenedAt: new Date(Date.UTC(2026, 11, 1, index)).toISOString(),
}))

function listed(wrapper: VueWrapper): string[] {
  return wrapper.findAll('[data-testid="sidebar-project"] .item-name').map(name => name.text())
}

registerEndpoint('/api/projects', () => [node({ id: 'pinned', name: 'pinned', pinned: true }), ...opened])
registerEndpoint('/api/health', () => ({ status: 'ok', databaseReachable: true, projectsRootReadable: true, folders: {} }))

describe('AppSidebar', () => {
  afterEach(() => {
    useCookie('hangar-sidebar-recent').value = null
    useCookie('hangar-sidebar-pinned').value = null
    useCookie('hangar-sidebar-pages').value = null
    useCookie('hangar-name-action').value = null
  })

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

  it('lists the 5 last opened projects by default', async () => {
    const wrapper = await mountSuspended(AppSidebar, { props: { compact: false } })

    await vi.waitFor(() => expect(listed(wrapper)).toEqual(['pinned', 'recent-11', 'recent-10', 'recent-9', 'recent-8', 'recent-7']))
  })

  it('follows the sidebar preferences', async () => {
    useCookie('hangar-sidebar-recent').value = 'ten'
    useCookie('hangar-sidebar-pinned').value = 'hidden'

    const wrapper = await mountSuspended(AppSidebar, { props: { compact: false } })

    await vi.waitFor(() => expect(listed(wrapper)).toHaveLength(10))
    expect(listed(wrapper)).not.toContain('pinned')
    expect(wrapper.text()).not.toContain('Pinned')
  })

  it('hides the recent list when asked', async () => {
    useCookie('hangar-sidebar-recent').value = 'hidden'

    const wrapper = await mountSuspended(AppSidebar, { props: { compact: false } })

    await vi.waitFor(() => expect(listed(wrapper)).toEqual(['pinned']))
    expect(wrapper.text()).not.toContain('Recent')
  })

  it('lists only the chosen pages in the menu', async () => {
    useCookie('hangar-sidebar-pages').value = ['stats']

    const wrapper = await mountSuspended(AppSidebar, { props: { compact: false } })

    expect(wrapper.findAll('.nav-item').map(item => item.attributes('title'))).toEqual(['Projects', 'Stats', 'Settings'])
  })

  it('opens a project with the chosen name action', async () => {
    useCookie('hangar-name-action').value = 'details'

    const wrapper = await mountSuspended(AppSidebar, { props: { compact: false } })

    await vi.waitFor(() => expect(listed(wrapper)).toContain('pinned'))
    expect(wrapper.find('[data-testid="sidebar-project"] .item-open').attributes('title')).toBe('View the details of pinned')
  })
})
