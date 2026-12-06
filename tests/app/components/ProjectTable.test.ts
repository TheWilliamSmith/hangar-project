import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ProjectTable from '../../../app/components/ProjectTable.vue'
import { node } from '../fixtures'

const now = new Date('2026-12-06T12:00:00.000Z')

describe('ProjectTable', () => {
  const ui = node({ id: 'ui', name: 'ui', parentId: 'web', path: '/Users/dev/group/web/ui' })
  const web = node({ id: 'web', name: 'web', parentId: 'group', path: '/Users/dev/group/web', tags: ['nuxt'] }, [ui])
  const projects = [node({ id: 'group', name: 'group', path: '/Users/dev/group', pinned: true }, [web]), node({ id: 'solo', name: 'solo' })]

  it('renders every level of the tree with its depth', async () => {
    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now } })

    const rows = wrapper.findAll('[data-testid="project-row"]')
    expect(rows.map(row => row.find('.name-text').text())).toEqual(['group', 'web', 'ui', 'solo'])
    expect(rows.map(row => row.attributes('style'))).toEqual(['--depth: 0;', '--depth: 1;', '--depth: 2;', '--depth: 0;'])
    expect(rows[0]?.find('.count').text()).toBe('2')
    expect(rows[1]?.text()).toContain('nuxt')
  })

  it('opens the row menu with pin, edit and delete', async () => {
    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now } })

    await wrapper.find('[aria-label="Actions for solo"]').trigger('click')

    expect(wrapper.findAll('[role="menuitem"]').map(item => item.text())).toEqual(['Pin', 'Edit', 'Delete'])
  })

  it('offers to unpin a pinned project', async () => {
    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now } })

    await wrapper.find('[aria-label="Actions for group"]').trigger('click')

    expect(wrapper.find('[data-key="toggle-pin"]').text()).toBe('Unpin')
  })

  it.each(['toggle-pin', 'edit', 'remove'])('emits the %s action with the project', async (action) => {
    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now } })

    await wrapper.find('[aria-label="Actions for ui"]').trigger('click')
    await wrapper.find(`[data-key="${action}"]`).trigger('click')

    expect(wrapper.emitted('action')?.[0]).toEqual([action, ui])
  })
})
