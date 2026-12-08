import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ProjectCardView from '../../../../../app/components/project/list/ProjectCardView.vue'
import type { ProjectInsights } from '../../../../../shared/types/insight'
import { node } from '../../../fixtures'

const now = new Date('2026-12-06T12:00:00.000Z')

describe('ProjectCardView', () => {
  const ui = node({ id: 'ui', name: 'ui', parentId: 'web', path: '/Users/dev/group/web/packages/ui', tags: ['vue'] })
  const web = node({ id: 'web', name: 'web', parentId: 'group', path: '/Users/dev/group/web' }, [ui])
  const api = node({ id: 'api', name: 'api', parentId: 'group', path: '/Users/dev/group/api' })
  const group = node({ id: 'group', name: 'group', path: '/Users/dev/group' }, [api, web])
  const solo = node({ id: 'solo', name: 'solo', path: '/Users/dev/solo', pinned: true })

  const mount = (projects = [group, solo], collapsed = new Set<string>(), insights: ProjectInsights = {}) =>
    mountSuspended(ProjectCardView, { props: { projects, insights, collapsed, now } })

  const titles = (wrapper: Awaited<ReturnType<typeof mount>>) =>
    wrapper.findAll('[data-testid="card-group"] > .group-head .group-title').map(title => title.text())

  it('shows root groups first, then standalone projects', async () => {
    const wrapper = await mount()

    const roots = wrapper.findAll('.cards > [data-testid="card-group"]')
    expect(roots.map(root => root.find('.group-title').text())).toEqual(['group', 'Projects'])
    expect(roots.map(root => root.find('.count').text())).toEqual(['2', '1'])
    expect(roots[1]?.findAll('.name').map(name => name.text())).toEqual(['solo'])
  })

  it('nests sub-groups inside their parent group, before its own projects', async () => {
    const wrapper = await mount([group])

    const root = wrapper.find('.cards > [data-testid="card-group"]')
    const body = root.element.querySelector(':scope > .group-body')
    expect([...(body?.children ?? [])].map(child => child.classList.contains('card-list') ? 'cards' : 'group')).toEqual(['group', 'cards'])
    expect([...(body?.querySelectorAll(':scope > .card-list .name') ?? [])].map(name => name.textContent?.trim())).toEqual(['api'])
    const nested = root.find('.group-body > [data-testid="card-group"]')
    expect(nested.find('.group-title').text()).toBe('web')
    expect(nested.classes()).toContain('nested')
    expect(nested.findAll('.name').map(name => name.text())).toEqual(['ui'])
  })

  it('only makes group headers collapsible', async () => {
    const wrapper = await mount()

    expect(wrapper.findAll('[data-testid="card-group"] > .group-head').map(head => head.find('.group-toggle').exists())).toEqual([true, true, false])
  })

  it('hides sub-groups with their parent', async () => {
    const wrapper = await mount([group, solo], new Set(['group']))

    expect(titles(wrapper)).toEqual(['group', 'Projects'])
    expect(wrapper.findAll('[data-testid="project-card"] .name').map(card => card.text())).toEqual(['solo'])
  })

  it('hides only the collapsed sub-group', async () => {
    const wrapper = await mount([group], new Set(['web']))

    expect(titles(wrapper)).toEqual(['group', 'web'])
    expect(wrapper.findAll('[data-testid="project-card"] .name').map(card => card.text())).toEqual(['api'])
  })

  it('emits toggles from chevrons and headers', async () => {
    const wrapper = await mount([group])

    await wrapper.find('[aria-label="Collapse web"]').trigger('click')
    const heads = wrapper.findAll('.group-head')
    await heads[0]?.trigger('click')
    await heads[1]?.trigger('click')

    expect(wrapper.emitted('toggle-group')).toEqual([['web'], ['group'], ['web']])
  })

  it('passes each project its insight', async () => {
    const wrapper = await mount([group, solo], new Set<string>(), {
      solo: { stacks: ['python'], branch: 'main' },
      ui: { stacks: ['vite', 'typescript'], branch: 'dev' },
    })

    const cards = wrapper.findAll('[data-testid="project-card"]')
    expect(cards.map(card => card.find('.tech-art').attributes('data-stack'))).toEqual(['vite', 'none', 'python'])
    expect(cards[2]?.find('.meta').text()).toBe('main · never opened')
  })

  it('forwards card actions from any depth', async () => {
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
