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

  const sectionTitles = (wrapper: Awaited<ReturnType<typeof mount>>) =>
    wrapper.findAll('[data-testid="card-section"] .section-title').map(title => title.text())

  it('lists one flat section per group with its trail, standalone projects first', async () => {
    const wrapper = await mount()

    expect(sectionTitles(wrapper)).toEqual(['Projects', 'group', 'group/web'])
    expect(wrapper.findAll('[data-testid="card-section"]').map(section => section.findAll('.name').map(name => name.text())))
      .toEqual([['solo'], ['api'], ['ui']])
    expect(wrapper.findAll('.section-count').map(count => count.text())).toEqual(['1', '1', '1'])
  })

  it('only makes group sections collapsible', async () => {
    const wrapper = await mount()

    const toggles = wrapper.findAll('[data-testid="card-section"]').map(section => section.find('.group-toggle').exists())
    expect(toggles).toEqual([false, true, true])
  })

  it('hides the cards of a collapsed section and emits toggles from the chevron and the header', async () => {
    const wrapper = await mount([group], new Set(['web']))

    expect(wrapper.findAll('[data-testid="project-card"] .name').map(card => card.text())).toEqual(['api'])
    await wrapper.find('[aria-label="Expand web"]').trigger('click')
    await wrapper.findAll('.section-head')[0]?.trigger('click')

    expect(wrapper.emitted('toggle-group')).toEqual([['web'], ['group']])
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
