import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import GroupCombobox from '../../../../../app/components/project/dialogs/GroupCombobox.vue'
import type { GroupOption } from '../../../../../app/types/project/projects'

const groups: GroupOption[] = [
  { id: 'app', name: 'App', path: '/Users/dev/Dev/App', trail: ['Dev'] },
  { id: 'components', name: 'ci-components', path: '/Users/dev/Work/DevOps/ci-components', trail: ['Work', 'DevOps'] },
  { id: 'templates', name: 'ci-templates', path: '/Users/dev/Work/DevOps/ci-templates', trail: ['Work', 'DevOps'] },
]

function mount(modelValue = '', folder = '') {
  return mountSuspended(GroupCombobox, { props: { groups, folder, modelValue } })
}

const results = (wrapper: Awaited<ReturnType<typeof mount>>) => wrapper.findAll('[data-testid="group-result"] .result-name').map(item => item.text())

describe('GroupCombobox', () => {
  it('shows the chosen group and opens the list on focus', async () => {
    const wrapper = await mount('templates')
    const input = wrapper.find('input')

    expect((input.element as HTMLInputElement).value).toBe('ci-templates')
    expect(wrapper.find('[role="listbox"]').exists()).toBe(false)

    await input.trigger('focus')

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(results(wrapper)).toHaveLength(3)
    expect(wrapper.find('[aria-selected="true"] .result-name').text()).toContain('ci-templates')
  })

  it('narrows the list to the closest names as you type', async () => {
    const wrapper = await mount()
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('cicomp')

    expect(results(wrapper)).toEqual(['ci-components Work › DevOps'])
  })

  it('puts the groups containing the folder first and marks them', async () => {
    const wrapper = await mount('', '~/Work/DevOps/ci-components/ci-data')

    await wrapper.find('input').trigger('focus')

    expect(results(wrapper)[0]).toContain('ci-components')
    expect(wrapper.findAll('.result-badge')).toHaveLength(1)
  })

  it('picks a group with the keyboard', async () => {
    const wrapper = await mount()
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('ci')
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('update:modelValue')).toEqual([['templates']])
    expect(wrapper.find('[role="listbox"]').exists()).toBe(false)
  })

  it('picks a group with the mouse and clears it', async () => {
    const wrapper = await mount('app')

    await wrapper.find('input').trigger('focus')
    await wrapper.findAll('[data-testid="group-result"]')[1]?.trigger('click')
    await wrapper.find('.clear').trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([['components'], ['']])
  })

  it('closes the list on Escape and says when nothing matches', async () => {
    const wrapper = await mount()
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('zzz')
    expect(wrapper.find('.empty').text()).toBe('No group matches "zzz".')

    await input.trigger('keydown', { key: 'Escape' })

    expect(wrapper.find('[role="listbox"]').exists()).toBe(false)
  })
})
