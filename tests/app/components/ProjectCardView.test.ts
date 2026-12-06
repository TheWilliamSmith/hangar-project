import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ProjectCardView from '../../../app/components/ProjectCardView.vue'
import { node } from '../fixtures'

describe('ProjectCardView', () => {
  const ui = node({ id: 'ui', name: 'ui', parentId: 'web', path: '/Users/dev/group/web/packages/ui', tags: ['vue'] })
  const web = node({ id: 'web', name: 'web', parentId: 'group', path: '/Users/dev/group/web' }, [ui])
  const api = node({ id: 'api', name: 'api', parentId: 'group', path: '/Users/dev/group/api' })
  const group = node({ id: 'group', name: 'group', path: '/Users/dev/group' }, [api, web])
  const solo = node({ id: 'solo', name: 'solo', path: '/Users/dev/solo', pinned: true })

  it('shows standalone projects first, then one section per group', async () => {
    const wrapper = await mountSuspended(ProjectCardView, { props: { projects: [group, solo], stacks: {}, collapsed: new Set<string>() } })

    const standalone = wrapper.find('.standalone')
    expect(standalone.findAll('[data-testid="project-card"] .name').map(card => card.text())).toEqual(['solo'])
    expect(wrapper.findAll('[data-testid="project-group"] > .group-head .group-name').map(name => name.text())).toEqual(['group', 'web'])
  })

  it('nests sub-groups inside their group with paths relative to it', async () => {
    const wrapper = await mountSuspended(ProjectCardView, { props: { projects: [group], stacks: {}, collapsed: new Set<string>() } })

    const root = wrapper.find('[data-testid="project-group"]')
    expect(root.find('.group-count').text()).toBe('3')
    expect(root.find('.grid').findAll('.name').map(name => name.text())).toEqual(['api'])

    const sub = root.find('.group-body [data-testid="project-group"]')
    expect(sub.find('.group-name').text()).toBe('web')
    expect(sub.find('[data-testid="project-card"] .path').text()).toBe('packages/ui')
    expect(sub.find('[data-testid="project-card"]').text()).toContain('vue')
  })

  it('hides the path when it repeats the project name', async () => {
    const wrapper = await mountSuspended(ProjectCardView, { props: { projects: [group], stacks: {}, collapsed: new Set<string>() } })

    expect(wrapper.find('[data-testid="project-card"]').find('.path').exists()).toBe(false)
  })

  it('hides the group path when it repeats the group name', async () => {
    const renamed = node({ id: 'group', name: 'group', path: '/Users/dev/group' }, [{ ...web, name: 'web' }])
    const wrapper = await mountSuspended(ProjectCardView, { props: { projects: [renamed], stacks: {}, collapsed: new Set<string>() } })

    expect(wrapper.find('.group-body [data-testid="project-group"] .group-path').exists()).toBe(false)
  })

  it('hides the content of a collapsed group and emits the toggle', async () => {
    const wrapper = await mountSuspended(ProjectCardView, { props: { projects: [group], stacks: {}, collapsed: new Set(['web']) } })

    expect(wrapper.findAll('[data-testid="project-card"] .name').map(card => card.text())).toEqual(['api'])
    await wrapper.find('[aria-label="Expand web"]').trigger('click')
    await wrapper.find('[aria-label="Collapse group"]').trigger('click')

    expect(wrapper.emitted('toggle-group')).toEqual([['web'], ['group']])
  })

  it('opens a project in VS Code from its name and in Warp from the terminal button', async () => {
    const wrapper = await mountSuspended(ProjectCardView, { props: { projects: [group], stacks: {}, collapsed: new Set<string>() } })

    await wrapper.find('[title="Open api in VS Code"]').trigger('click')
    await wrapper.find('[title="Open group in VS Code"]').trigger('click')
    await wrapper.find('[aria-label="Open ui in Warp"]').trigger('click')
    await wrapper.find('[aria-label="Open web in VS Code"]').trigger('click')

    expect(wrapper.emitted('action')).toEqual([
      ['vscode', api],
      ['vscode', group],
      ['warp-tab', ui],
      ['vscode', web],
    ])
  })

  it('shows stack badges on cards and group headers', async () => {
    const wrapper = await mountSuspended(ProjectCardView, {
      props: { projects: [group, solo], stacks: { solo: ['python'], web: ['docker'], ui: ['vite', 'typescript'] }, collapsed: new Set<string>() },
    })

    const badges = (selector: string) => wrapper.find(selector).findAll('[data-testid="stack-badge"]').map(badge => badge.text())
    expect(badges('.standalone [data-testid="project-card"]')).toEqual(['Python'])
    expect(badges('.group-body [data-testid="project-group"] > .group-head')).toEqual(['Docker'])
    expect(badges('.group-body [data-testid="project-group"] [data-testid="project-card"]')).toEqual(['Vite', 'TypeScript'])
  })

  it('forwards actions from nested cards and group headers', async () => {
    const wrapper = await mountSuspended(ProjectCardView, { props: { projects: [group], stacks: {}, collapsed: new Set<string>() } })

    await wrapper.find('[aria-label="Actions for ui"]').trigger('click')
    await wrapper.find('[data-key="edit"]').trigger('click')
    await wrapper.find('[aria-label="Actions for web"]').trigger('click')
    await wrapper.find('[data-key="toggle-pin"]').trigger('click')

    expect(wrapper.emitted('action')).toEqual([
      ['edit', ui],
      ['toggle-pin', web],
    ])
  })
})
