import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ProjectCardView from '../../../app/components/ProjectCardView.vue'
import type { ProjectInsights } from '../../../shared/types/insight'
import { node } from '../fixtures'

const now = new Date('2026-12-06T12:00:00.000Z')

describe('ProjectCardView', () => {
  const ui = node({ id: 'ui', name: 'ui', parentId: 'web', path: '/Users/dev/group/web/packages/ui', tags: ['vue'] })
  const web = node({ id: 'web', name: 'web', parentId: 'group', path: '/Users/dev/group/web' }, [ui])
  const api = node({ id: 'api', name: 'api', parentId: 'group', path: '/Users/dev/group/api' })
  const group = node({ id: 'group', name: 'group', path: '/Users/dev/group' }, [api, web])
  const solo = node({ id: 'solo', name: 'solo', path: '/Users/dev/solo', pinned: true })

  const mount = (projects = [group], collapsed = new Set<string>(), insights: ProjectInsights = {}) =>
    mountSuspended(ProjectCardView, { props: { projects, insights, collapsed, now } })

  it('shows standalone projects first, then one section per group', async () => {
    const wrapper = await mount([group, solo])

    expect(wrapper.find('.standalone').findAll('[data-testid="project-card"] .name').map(card => card.text())).toEqual(['solo'])
    expect(wrapper.findAll('[data-testid="project-group"] > .group-head .group-name').map(name => name.text())).toEqual(['group', 'web'])
  })

  it('nests sub-groups inside their group', async () => {
    const wrapper = await mount()

    const root = wrapper.find('[data-testid="project-group"]')
    expect(root.find('.group-count').text()).toBe('3')
    expect(root.find('.list').findAll('.name').map(name => name.text())).toEqual(['api'])

    const sub = root.find('.group-body [data-testid="project-group"]')
    expect(sub.find('.group-name').text()).toBe('web')
    expect(sub.find('[data-testid="project-card"]').text()).toContain('vue')
  })

  it('hides the group path when it repeats the group name', async () => {
    const renamed = node({ id: 'group', name: 'group', path: '/Users/dev/group' }, [{ ...web, name: 'web' }])
    const wrapper = await mount([renamed])

    expect(wrapper.find('.group-body [data-testid="project-group"] .group-path').exists()).toBe(false)
  })

  it('hides the content of a collapsed group and emits the toggle', async () => {
    const wrapper = await mount([group], new Set(['web']))

    expect(wrapper.findAll('[data-testid="project-card"] .name').map(card => card.text())).toEqual(['api'])
    await wrapper.find('[aria-label="Expand web"]').trigger('click')
    await wrapper.find('[aria-label="Collapse group"]').trigger('click')

    expect(wrapper.emitted('toggle-group')).toEqual([['web'], ['group']])
  })

  it('passes each project its insight', async () => {
    const wrapper = await mount([group, solo], new Set<string>(), {
      solo: { stacks: ['python'], branch: 'main' },
      web: { stacks: ['docker'], branch: null },
      ui: { stacks: ['vite', 'typescript'], branch: 'dev' },
    })

    const badges = (selector: string) => wrapper.find(selector).findAll('[data-testid="stack-badge"]').map(badge => badge.text())
    expect(badges('.standalone [data-testid="project-card"]')).toEqual(['Python'])
    expect(badges('.group-body [data-testid="project-group"] > .group-head')).toEqual(['Docker'])
    expect(badges('.group-body [data-testid="project-group"] [data-testid="project-card"]')).toEqual(['Vite', 'TypeScript'])
    expect(wrapper.find('.standalone .meta').text()).toBe('main · never opened')
  })

  it('forwards actions from nested cards and group headers', async () => {
    const wrapper = await mount()

    await wrapper.find('[aria-label="Open api in VS Code"]').trigger('click')
    await wrapper.find('[title="Open group in VS Code"]').trigger('click')
    await wrapper.find('[aria-label="Open ui in Warp"]').trigger('click')
    await wrapper.find('[aria-label="Actions for ui"]').trigger('click')
    await wrapper.find('[data-key="edit"]').trigger('click')
    await wrapper.find('[aria-label="Actions for web"]').trigger('click')
    await wrapper.find('[data-key="toggle-pin"]').trigger('click')

    expect(wrapper.emitted('action')).toEqual([
      ['vscode', api],
      ['vscode', group],
      ['warp-tab', ui],
      ['edit', ui],
      ['toggle-pin', web],
    ])
  })
})
