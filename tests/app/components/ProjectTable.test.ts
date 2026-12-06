import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ProjectTable from '../../../app/components/ProjectTable.vue'
import { node, project } from '../fixtures'

const now = new Date('2026-12-06T12:00:00.000Z')

describe('ProjectTable', () => {
  const api = project({ id: 'api', name: 'api', parentId: 'group', path: '/Users/dev/group/api', tags: ['nuxt'] })
  const projects = [node({ id: 'group', name: 'group', path: '/Users/dev/group', pinned: true }, [api]), node({ id: 'solo', name: 'solo' })]

  it('renders groups followed by their sub-projects', async () => {
    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now } })

    const rows = wrapper.findAll('[data-testid="project-row"]')
    expect(rows.map(row => row.find('.name-text').text())).toEqual(['group', 'api', 'solo'])
    expect(rows.map(row => row.classes('nested'))).toEqual([false, true, false])
    expect(rows[0]?.find('.count').text()).toBe('1')
    expect(rows[1]?.text()).toContain('nuxt')
  })

  it('emits edit and remove with the project', async () => {
    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now } })

    await wrapper.find('[aria-label="Edit api"]').trigger('click')
    await wrapper.find('[aria-label="Delete solo"]').trigger('click')

    expect(wrapper.emitted('edit')?.[0]).toEqual([api])
    expect(wrapper.emitted('remove')?.[0]?.[0]).toMatchObject({ id: 'solo' })
  })
})
