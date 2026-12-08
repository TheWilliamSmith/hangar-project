import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ProjectFolderBadge from '../../../../app/components/project/ProjectFolderBadge.vue'

async function mountBadge(projectId: string, compact = false) {
  const wrapper = await mountSuspended(ProjectFolderBadge, { props: { projectId, compact } })
  await flushPromises()
  return wrapper
}

registerEndpoint('/api/health', () => ({
  status: 'ok',
  projectsRootReadable: true,
  databaseReachable: true,
  folders: { found: 'available', gone: 'missing', broken: 'invalid' },
}))

describe('ProjectFolderBadge', () => {
  it('shows that the folder exists', async () => {
    const wrapper = await mountBadge('found')
    const badge = wrapper.find('[data-testid="folder-badge"]')

    expect(badge.attributes('data-state')).toBe('available')
    expect(badge.classes()).toContain('found')
    expect(badge.text()).toBe('Folder found')
  })

  it('keeps only the icon for a found folder when compact', async () => {
    const wrapper = await mountBadge('found', true)

    expect(wrapper.find('[data-testid="folder-badge"]').text()).toBe('')
    expect(wrapper.find('[data-testid="folder-badge"]').attributes('aria-label')).toBe('Folder found')
  })

  it('warns when the folder is missing, even when compact', async () => {
    const wrapper = await mountBadge('gone', true)
    const badge = wrapper.find('[data-testid="folder-badge"]')

    expect(badge.classes()).toContain('warning')
    expect(badge.attributes('role')).toBe('status')
    expect(badge.text()).toBe('Missing')
  })

  it('warns when the path is no longer a readable folder', async () => {
    const wrapper = await mountBadge('broken')

    expect(wrapper.find('[data-testid="folder-badge"]').text()).toBe('Folder unreadable')
  })

  it('shows nothing for a project the health check has not seen yet', async () => {
    const wrapper = await mountBadge('new')

    expect(wrapper.find('[data-testid="folder-badge"]').exists()).toBe(false)
  })
})
