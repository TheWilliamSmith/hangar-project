import { mountSuspended } from '@nuxt/test-utils/runtime'
import { Pin } from 'lucide-vue-next'
import { describe, expect, it } from 'vitest'
import SidebarProjectList from '../../../../app/components/layout/SidebarProjectList.vue'
import type { ProjectInsights } from '../../../../shared/types/insight'
import { project } from '../../fixtures'

describe('SidebarProjectList', () => {
  const hangar = project({ id: 'hangar', name: 'hangar' })
  const insights: ProjectInsights = { hangar: { stacks: [], branch: 'main', remote: { provider: 'github', url: 'https://github.com/me/hangar' } } }

  it('opens a project in VS Code or in Warp', async () => {
    const wrapper = await mountSuspended(SidebarProjectList, {
      props: { title: 'Pinned', icon: Pin, projects: [hangar], empty: 'Nothing pinned.', shortcuts: ['vscode', 'warp-tab', 'remote'], insights },
    })

    await wrapper.find('[title="Open hangar in VS Code"]').trigger('click')
    await wrapper.find('[aria-label="Open hangar in VS Code"]').trigger('click')
    await wrapper.find('[aria-label="Open hangar in Warp"]').trigger('click')
    await wrapper.find('[aria-label="Open hangar on GitHub"]').trigger('click')

    expect(wrapper.emitted('launch')).toEqual([
      [hangar, 'vscode'],
      [hangar, 'vscode'],
      [hangar, 'warp-tab'],
      [hangar, 'remote'],
    ])
  })

  it('shows only the chosen shortcuts', async () => {
    const wrapper = await mountSuspended(SidebarProjectList, {
      props: { title: 'Pinned', icon: Pin, projects: [hangar], empty: 'Nothing pinned.', shortcuts: ['warp-window'], insights: {} },
    })

    expect(wrapper.findAll('[data-shortcut]').map(button => button.attributes('data-shortcut'))).toEqual(['warp-window'])
  })

  it('shows the empty message', async () => {
    const wrapper = await mountSuspended(SidebarProjectList, {
      props: { title: 'Recent', icon: Pin, projects: [], empty: 'Nothing opened yet.', shortcuts: [], insights: {} },
    })

    expect(wrapper.text()).toContain('Nothing opened yet.')
    expect(wrapper.find('[data-testid="sidebar-project"]').exists()).toBe(false)
  })
})
