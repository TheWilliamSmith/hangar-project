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

  const mount = (projects = [group, solo], collapsed = new Set<string>(), insights: ProjectInsights = {}) =>
    mountSuspended(ProjectCardView, { props: { projects, insights, collapsed, now } })

  it('shows one block per root group with flat sections inside, standalone projects first', async () => {
    const wrapper = await mount()

    const blocks = wrapper.findAll('[data-testid="card-block"]')
    expect(blocks.map(block => block.find('.block-title').text())).toEqual(['Projects', 'group'])
    expect(blocks.map(block => block.find('.block-head .count').text())).toEqual(['1', '2'])
    expect(blocks[0]?.findAll('.name').map(name => name.text())).toEqual(['solo'])
    expect(blocks[1]?.find('.block-body > .card-list').findAll('.name').map(name => name.text())).toEqual(['api'])

    const section = blocks[1]?.find('[data-testid="card-section"]')
    expect(section?.find('.section-title').text()).toBe('web')
    expect(section?.findAll('.name').map(name => name.text())).toEqual(['ui'])
  })

  it('only makes group headers collapsible', async () => {
    const wrapper = await mount()

    expect(wrapper.findAll('[data-testid="card-block"]').map(block => block.find('.block-head .group-toggle').exists())).toEqual([false, true])
    expect(wrapper.find('[data-testid="card-section"] .group-toggle').exists()).toBe(true)
  })

  it('hides everything inside a collapsed root group', async () => {
    const wrapper = await mount([group, solo], new Set(['group']))

    expect(wrapper.findAll('[data-testid="project-card"] .name').map(card => card.text())).toEqual(['solo'])
    expect(wrapper.find('[data-testid="card-section"]').exists()).toBe(false)
  })

  it('hides the cards of a collapsed section only', async () => {
    const wrapper = await mount([group], new Set(['web']))

    expect(wrapper.findAll('[data-testid="project-card"] .name').map(card => card.text())).toEqual(['api'])
    expect(wrapper.find('[data-testid="card-section"]').exists()).toBe(true)
  })

  it('emits toggles from chevrons and headers', async () => {
    const wrapper = await mount([group])

    await wrapper.find('[aria-label="Collapse web"]').trigger('click')
    await wrapper.find('.block-head').trigger('click')
    await wrapper.find('.section-head').trigger('click')

    expect(wrapper.emitted('toggle-group')).toEqual([['web'], ['group'], ['web']])
  })

  it('passes each project its insight', async () => {
    const wrapper = await mount([group, solo], new Set<string>(), {
      solo: { stacks: ['python'], branch: 'main' },
      ui: { stacks: ['vite', 'typescript'], branch: 'dev' },
    })

    const cards = wrapper.findAll('[data-testid="project-card"]')
    expect(cards.map(card => card.find('.tech-art').attributes('data-stack'))).toEqual(['python', 'none', 'vite'])
    expect(cards[0]?.find('.meta').text()).toBe('main · never opened')
  })

  it('forwards card actions', async () => {
    const wrapper = await mount()

    await wrapper.find('[aria-label="Open api in VS Code"]').trigger('click')
    await wrapper.find('[aria-label="Open ui in Warp"]').trigger('click')
    await wrapper.find('[aria-label="Actions for solo"]').trigger('click')
    await wrapper.find('[data-key="edit"]').trigger('click')

    expect(wrapper.emitted('action')).toEqual([
      ['vscode', api],
      ['warp-tab', ui],
      ['edit', solo],
    ])
  })
})
