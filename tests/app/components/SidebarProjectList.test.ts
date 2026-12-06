import { mountSuspended } from '@nuxt/test-utils/runtime'
import { Pin } from 'lucide-vue-next'
import { describe, expect, it } from 'vitest'
import SidebarProjectList from '../../../app/components/SidebarProjectList.vue'
import { project } from '../fixtures'

describe('SidebarProjectList', () => {
  const hangar = project({ id: 'hangar', name: 'hangar' })

  it('opens a project in VS Code or in Warp', async () => {
    const wrapper = await mountSuspended(SidebarProjectList, {
      props: { title: 'Pinned', icon: Pin, projects: [hangar], empty: 'Nothing pinned.' },
    })

    await wrapper.find('[title="Open hangar in VS Code"]').trigger('click')
    await wrapper.find('[aria-label="Open hangar in VS Code"]').trigger('click')
    await wrapper.find('[aria-label="Open hangar in Warp"]').trigger('click')

    expect(wrapper.emitted('launch')).toEqual([
      [hangar, 'vscode'],
      [hangar, 'vscode'],
      [hangar, 'warp-tab'],
    ])
  })

  it('shows the empty message', async () => {
    const wrapper = await mountSuspended(SidebarProjectList, {
      props: { title: 'Recent', icon: Pin, projects: [], empty: 'Nothing opened yet.' },
    })

    expect(wrapper.text()).toContain('Nothing opened yet.')
    expect(wrapper.find('[data-testid="sidebar-project"]').exists()).toBe(false)
  })
})
