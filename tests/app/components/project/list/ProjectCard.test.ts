import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import ProjectCard from '../../../../../app/components/project/list/ProjectCard.vue'
import { STACK_META } from '../../../../../app/utils/project/stacks'
import type { ProjectInsight } from '../../../../../shared/types/insight'
import type { Shortcut } from '../../../../../shared/types/settings'
import { project } from '../../../fixtures'

const now = new Date('2026-12-06T12:00:00.000Z')

describe('ProjectCard', () => {
  afterEach(() => {
    useCookie('hangar-project-details').value = null
    useCookie('hangar-name-action').value = null
  })

  const hangar = project({ path: '/Users/dev/perso/hangar', lastOpenedAt: '2026-12-06T10:00:00.000Z', tags: ['tool'] })
  const remote = { provider: 'github' as const, url: 'https://github.com/me/hangar' }
  const insight: ProjectInsight = { stacks: ['nuxt', 'typescript', 'pnpm', 'docker'], branch: 'main', remote }

  const mount = (overrides: Partial<ProjectInsight> = {}, shortcuts: Shortcut[] = ['vscode', 'warp-tab']) =>
    mountSuspended(ProjectCard, { props: { project: hangar, insight: { ...insight, ...overrides }, shortcuts, now } })

  it('shows the name, branch, last opening and home-relative path', async () => {
    const wrapper = await mount()

    expect(wrapper.find('.name').text()).toBe('hangar')
    expect(wrapper.find('.meta').text()).toBe('main · opened 2 hr. ago')
    expect(wrapper.find('.path').text()).toBe('~/perso/hangar')
  })

  it('omits the branch outside a repository', async () => {
    const wrapper = await mount({ branch: null })

    expect(wrapper.find('.meta').text()).toBe('opened 2 hr. ago')
  })

  it('shows tags but no stack badges', async () => {
    const wrapper = await mount()

    expect(wrapper.find('[data-testid="stack-badge"]').exists()).toBe(false)
    expect(wrapper.find('.tag').text()).toBe('tool')
  })

  it('draws the art with the real logo of the primary stack', async () => {
    const wrapper = await mount()

    expect(wrapper.find('.tech-art').attributes('data-stack')).toBe('nuxt')
    expect(wrapper.find('[data-testid="tech-logo"] path').attributes('d')).toBe(STACK_META.nuxt.icon)
  })

  it('draws a neutral art without a logo when no stack is detected', async () => {
    const wrapper = await mount({ stacks: [] })

    expect(wrapper.find('.tech-art').attributes('data-stack')).toBe('none')
    expect(wrapper.find('[data-testid="tech-logo"]').exists()).toBe(false)
  })

  it.each([
    ['Open hangar in VS Code', 'vscode'],
    ['Open hangar in Warp', 'warp-tab'],
  ])('emits an open action from "%s"', async (label, action) => {
    const wrapper = await mount()

    await wrapper.find(`[aria-label="${label}"]`).trigger('click')

    expect(wrapper.emitted('action')).toEqual([[action, hangar]])
  })

  it('keeps the other actions in the menu', async () => {
    const wrapper = await mount()

    await wrapper.find('[aria-label="Actions for hangar"]').trigger('click')
    await wrapper.find('[data-key="remove"]').trigger('click')

    expect(wrapper.emitted('action')).toEqual([['remove', hangar]])
  })

  it('shows only the chosen shortcuts, the first one as primary', async () => {
    const wrapper = await mount({}, ['warp-window', 'remote'])

    const buttons = wrapper.findAll('[data-shortcut]')
    expect(buttons.map(button => button.attributes('data-shortcut'))).toEqual(['warp-window', 'remote'])
    expect(buttons[0]?.classes()).toContain('primary')
    expect(buttons[1]?.attributes('aria-label')).toBe('Open hangar on GitHub')
  })

  it('hides the remote shortcut without a remote', async () => {
    const wrapper = await mount({ remote: null }, ['vscode', 'remote'])

    expect(wrapper.findAll('[data-shortcut]').map(button => button.attributes('data-shortcut'))).toEqual(['vscode'])
  })

  it('emits the remote shortcut and lists it in the menu', async () => {
    const wrapper = await mount({}, ['remote'])

    await wrapper.find('[data-shortcut="remote"]').trigger('click')
    await wrapper.find('[aria-label="Actions for hangar"]').trigger('click')

    expect(wrapper.emitted('action')).toEqual([['remote', hangar]])
    expect(wrapper.find('[data-key="remote"]').text()).toBe('Open on GitHub')
  })

  it('shows only the chosen details', async () => {
    useCookie('hangar-project-details').value = ['branch', 'tags']

    const wrapper = await mount()

    expect(wrapper.find('[data-testid="card-meta"]').text()).toBe('main')
    expect(wrapper.find('[data-testid="card-tags"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="card-path"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="card-art"]').exists()).toBe(false)
    expect(wrapper.find('.project-card').classes()).toContain('plain')
  })

  it('hides the meta line when neither branch nor opening is shown', async () => {
    useCookie('hangar-project-details').value = ['path']

    const wrapper = await mount()

    expect(wrapper.find('[data-testid="card-meta"]').exists()).toBe(false)
  })

  it('runs the chosen action from the project name', async () => {
    useCookie('hangar-name-action').value = 'details'

    const wrapper = await mount()
    await wrapper.find('.name-open').trigger('click')

    expect(wrapper.emitted('action')).toEqual([['details', hangar]])
    expect(wrapper.find('.name-open').attributes('title')).toBe('View the details of hangar')
  })
})
