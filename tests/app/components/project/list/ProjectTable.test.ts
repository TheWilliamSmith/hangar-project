import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import ProjectTable from '../../../../../app/components/project/list/ProjectTable.vue'
import { provideListSelection } from '../../../../../app/composables/project/useListSelection'
import { node } from '../../../fixtures'

const now = new Date('2026-12-06T12:00:00.000Z')

describe('ProjectTable', () => {
  afterEach(() => {
    useCookie('hangar-project-details').value = null
    useCookie('hangar-name-action').value = null
    useCookie('hangar-dates').value = null
  })

  const ui = node({ id: 'ui', name: 'ui', parentId: 'web', path: '/Users/dev/group/web/ui' })
  const web = node({ id: 'web', name: 'web', parentId: 'group', path: '/Users/dev/group/web', tags: ['nuxt'] }, [ui])
  const projects = [node({ id: 'group', name: 'group', path: '/Users/dev/group', pinned: true }, [web]), node({ id: 'solo', name: 'solo' })]

  it('renders every level of the tree with its depth', async () => {
    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now, insights: {}, collapsed: new Set<string>() } })

    const rows = wrapper.findAll('[data-testid="project-row"]')
    expect(rows.map(row => row.find('.name-text').text())).toEqual(['group', 'web', 'ui', 'solo'])
    expect(rows.map(row => row.attributes('style'))).toEqual([
      '--depth: 0; --i: 0;',
      '--depth: 1; --i: 1;',
      '--depth: 2; --i: 2;',
      '--depth: 0; --i: 3;',
    ])
    expect(rows[0]?.find('.count').text()).toBe('2')
    expect(rows[1]?.text()).toContain('nuxt')
  })

  it('marks archived projects and the selected row', async () => {
    const archived = node({ id: 'old', name: 'old', path: '/Users/dev/old', archivedAt: '2026-12-08T09:00:00.000Z' })
    const Host = defineComponent({
      setup() {
        provideListSelection().value = 'old'
        return () => h(ProjectTable, { projects: [archived, node({ id: 'solo', name: 'solo' })], now, insights: {}, collapsed: new Set<string>() })
      },
    })
    const wrapper = await mountSuspended(Host)

    const rows = wrapper.findAll('[data-testid="project-row"]')
    expect(rows.map(row => row.attributes('data-project-id'))).toEqual(['old', 'solo'])
    expect(rows[0]?.classes()).toEqual(expect.arrayContaining(['archived', 'selected']))
    expect(rows[0]?.find('[data-testid="archived-badge"]').text()).toBe('Archived')
    expect(rows[1]?.classes()).not.toContain('selected')
    expect(rows[1]?.find('[data-testid="archived-badge"]').exists()).toBe(false)
  })

  it('opens the row menu with open, pin, edit and delete', async () => {
    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now, insights: {}, collapsed: new Set<string>() } })

    await wrapper.find('[aria-label="Actions for solo"]').trigger('click')

    expect(wrapper.findAll('[role="menuitem"]').map(item => item.text())).toEqual([
      'Open in VS Code',
      'Open in Warp tab',
      'Open in Warp window',
      'Run in Warp',
      'View details',
      'Pin',
      'Archive',
      'Edit',
      'Delete',
    ])
  })

  it('hides the children of a collapsed group', async () => {
    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now, insights: {}, collapsed: new Set(['web']) } })

    expect(wrapper.findAll('[data-testid="project-row"] .name-text').map(name => name.text())).toEqual(['group', 'web', 'solo'])
    expect(wrapper.find('[aria-label="Expand web"]').attributes('aria-expanded')).toBe('false')
    expect(wrapper.find('[aria-label="Collapse group"]').attributes('aria-expanded')).toBe('true')
  })

  it('emits the toggled group', async () => {
    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now, insights: {}, collapsed: new Set<string>() } })

    await wrapper.find('[aria-label="Collapse web"]').trigger('click')

    expect(wrapper.emitted('toggle-group')).toEqual([['web']])
  })

  it('opens in VS Code from the name or its button and in Warp from the terminal button', async () => {
    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now, insights: {}, collapsed: new Set<string>() } })

    await wrapper.find('[title="Open ui in VS Code"]').trigger('click')
    await wrapper.find('[aria-label="Open solo in VS Code"]').trigger('click')
    await wrapper.find('[aria-label="Open solo in Warp"]').trigger('click')

    expect(wrapper.emitted('action')).toEqual([
      ['vscode', ui],
      ['vscode', projects[1]],
      ['warp-tab', projects[1]],
    ])
  })

  it('shows when each project was last opened', async () => {
    const opened = [node({ id: 'a', name: 'a', lastOpenedAt: '2026-12-06T11:00:00.000Z' }), node({ id: 'b', name: 'b' })]
    const wrapper = await mountSuspended(ProjectTable, { props: { projects: opened, now, insights: {}, collapsed: new Set<string>() } })

    expect(wrapper.findAll('.updated').map(cell => cell.text())).toEqual(['1 hr. ago', 'never'])
  })

  it('offers to unpin a pinned project', async () => {
    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now, insights: {}, collapsed: new Set<string>() } })

    await wrapper.find('[aria-label="Actions for group"]').trigger('click')

    expect(wrapper.find('[data-key="toggle-pin"]').text()).toBe('Unpin')
  })

  it('shows the detected stack of each project', async () => {
    const wrapper = await mountSuspended(ProjectTable, {
      props: { projects, now, insights: { web: { stacks: ['nuxt', 'node', 'docker'], branch: 'main' } }, collapsed: new Set<string>() },
    })

    const rows = wrapper.findAll('[data-testid="project-row"]')
    expect(rows[1]?.findAll('[data-testid="stack-badge"]').map(badge => badge.text())).toEqual(['Nuxt', 'Node'])
    expect(rows[1]?.find('.stack-more').text()).toBe('+1')
    expect(rows[0]?.findAll('[data-testid="stack-badge"]')).toHaveLength(0)
  })

  it.each(['vscode', 'warp-tab', 'warp-window', 'run', 'toggle-pin', 'toggle-archive', 'edit', 'remove'])('emits the %s action from the menu', async (action) => {
    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now, insights: {}, collapsed: new Set<string>() } })

    await wrapper.find('[aria-label="Actions for ui"]').trigger('click')
    await wrapper.find(`[data-key="${action}"]`).trigger('click')

    expect(wrapper.emitted('action')?.[0]).toEqual([action, ui])
  })

  it('shows a stack placeholder while insights load, then the badges', async () => {
    const projects = [node({ id: 'api', name: 'api' }), node({ id: 'web', name: 'web' })]
    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now, insights: {}, collapsed: new Set<string>(), insightsLoading: true } })

    expect(wrapper.findAll('[data-testid="skeleton"]')).toHaveLength(2)

    await wrapper.setProps({ insightsLoading: false })

    expect(wrapper.findAll('[data-testid="skeleton"]')).toHaveLength(0)
  })

  it('shows only the chosen detail columns', async () => {
    useCookie('hangar-project-details').value = ['tags']

    const wrapper = await mountSuspended(ProjectTable, { props: { projects, now, insights: {}, collapsed: new Set<string>() } })

    expect(wrapper.findAll('th.mono-label').map(header => header.text())).toEqual(['Project', 'Tags'])
    expect(wrapper.findAll('[data-testid="project-row"]')[1]?.findAll('td')).toHaveLength(3)
  })

  it('runs the chosen action from the project name and shows absolute dates on demand', async () => {
    useCookie('hangar-name-action').value = 'warp-tab'
    useCookie('hangar-dates').value = 'absolute'
    const opened = node({ id: 'api', name: 'api', lastOpenedAt: '2026-11-20T08:05:00.000Z' })

    const wrapper = await mountSuspended(ProjectTable, { props: { projects: [opened], now, insights: {}, collapsed: new Set<string>() } })
    await wrapper.find('.name-text').trigger('click')

    expect(wrapper.emitted('action')).toEqual([['warp-tab', opened]])
    expect(wrapper.find('.name-text').attributes('title')).toBe('Open api in Warp')
    expect(wrapper.find('.updated').text()).toMatch(/^Nov 20, \d{2}:05$/)
  })
})
