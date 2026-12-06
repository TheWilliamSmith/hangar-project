import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ProjectCard from '../../../app/components/ProjectCard.vue'
import { STACK_META } from '../../../app/utils/stacks'
import type { ProjectInsight } from '../../../shared/types/insight'
import { project } from '../fixtures'

const now = new Date('2026-12-06T12:00:00.000Z')

describe('ProjectCard', () => {
  const hangar = project({ path: '/Users/dev/perso/hangar', lastOpenedAt: '2026-12-06T10:00:00.000Z', tags: ['tool'] })
  const insight: ProjectInsight = { stacks: ['nuxt', 'typescript', 'pnpm', 'docker'], branch: 'main' }

  const mount = (overrides: Partial<ProjectInsight> = {}) =>
    mountSuspended(ProjectCard, { props: { project: hangar, insight: { ...insight, ...overrides }, now } })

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

  it('lists every stack, marking the primary one, followed by tags', async () => {
    const wrapper = await mount()

    const badges = wrapper.findAll('[data-testid="stack-badge"]')
    expect(badges.map(badge => badge.text())).toEqual(['Nuxt', 'TypeScript', 'pnpm', 'Docker'])
    expect(badges.map(badge => badge.find('.stack-dot').exists())).toEqual([true, false, false, false])
    expect(wrapper.find('.tag').text()).toBe('tool')
  })

  it('draws the art with the real logo of the primary stack', async () => {
    const wrapper = await mount()

    expect(wrapper.find('.tech-art').attributes('data-stack')).toBe('nuxt')
    expect(wrapper.find('[data-testid="tech-logo"]').attributes('d')).toBe(STACK_META.nuxt.icon)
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
})
