import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import TagPicker from '../../../../../app/components/project/dialogs/TagPicker.vue'
import type { TagCount } from '../../../../../app/types/project/tags'

const tags: TagCount[] = [
  { tag: 'nuxt', count: 9 },
  { tag: 'docker', count: 4 },
  { tag: 'node', count: 2 },
]

function mount(modelValue: string[] = []) {
  return mountSuspended(TagPicker, {
    props: { tags, modelValue, 'onUpdate:modelValue': (value: string[]) => wrapper.setProps({ modelValue: value }) },
  })
}

let wrapper: Awaited<ReturnType<typeof mount>>

const results = () => wrapper.findAll('[data-testid="tag-result"] .result-name').map(item => item.text())
const picked = () => wrapper.findAll('[data-testid="picked-tag"]').map(item => item.text())

describe('TagPicker', () => {
  it('shows the picked tags and lists every tag on focus', async () => {
    wrapper = await mount(['nuxt'])

    expect(picked()).toEqual(['nuxt'])

    await wrapper.find('input').trigger('focus')

    expect(results()).toEqual(['nuxt', 'docker', 'node'])
    expect(wrapper.find('[aria-selected="true"] .result-name').text()).toBe('nuxt')
  })

  it('picks the closest tag with the keyboard and keeps the list open', async () => {
    wrapper = await mount()
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('dock')
    await input.trigger('keydown', { key: 'Enter' })

    expect(picked()).toEqual(['docker'])
    expect((input.element as HTMLInputElement).value).toBe('')
    expect(wrapper.find('[role="listbox"]').exists()).toBe(true)
  })

  it('creates a new tag and removes tags', async () => {
    wrapper = await mount(['nuxt'])
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('Redis')
    expect(results()[0]).toBe('Create "redis"')
    await wrapper.find('[data-testid="tag-result"]').trigger('click')
    await wrapper.find('[aria-label="Remove tag nuxt"]').trigger('click')

    expect(picked()).toEqual(['redis'])
  })

  it('adds the tags typed before a comma and the rest on blur', async () => {
    wrapper = await mount()
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('Nuxt, api')
    expect(picked()).toEqual(['nuxt'])
    await input.trigger('blur')

    expect(picked()).toEqual(['nuxt', 'api'])
    expect(wrapper.find('[role="listbox"]').exists()).toBe(false)
  })

  it('removes the last tag with Backspace and explains an invalid tag', async () => {
    wrapper = await mount(['nuxt', 'docker'])
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.trigger('keydown', { key: 'Backspace' })
    expect(picked()).toEqual(['nuxt'])

    await input.setValue('a+b')
    expect(wrapper.find('.issue').text()).toBe('Tags may only contain letters, digits, dots, dashes and underscores')
    await input.trigger('keydown', { key: 'Escape' })

    expect(wrapper.find('[role="listbox"]').exists()).toBe(false)
  })
})
