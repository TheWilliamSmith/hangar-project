import { mountSuspended } from '@nuxt/test-utils/runtime'
import { Moon, Sun } from 'lucide-vue-next'
import { describe, expect, it } from 'vitest'
import ChoiceCards from '../../../../app/components/ui/ChoiceCards.vue'

const options = [
  { value: 'light', label: 'Light', hint: 'Always light', icon: Sun },
  { value: 'dark', label: 'Dark', hint: 'Always dark', icon: Moon },
]

describe('ChoiceCards', () => {
  it('renders one radio card per option and marks the selected one', async () => {
    const wrapper = await mountSuspended(ChoiceCards, { props: { name: 'theme', legend: 'Theme', options, modelValue: 'dark' } })

    expect(wrapper.findAll('.label').map(label => label.text())).toEqual(['Light', 'Dark'])
    expect(wrapper.find('input:checked').attributes('value')).toBe('dark')
    expect(wrapper.find('.choice.selected').attributes('data-value')).toBe('dark')
    expect(wrapper.find('.preview').exists()).toBe(false)
  })

  it('emits the chosen option', async () => {
    const wrapper = await mountSuspended(ChoiceCards, { props: { name: 'theme', legend: 'Theme', options, modelValue: 'dark' } })

    await wrapper.find('input[value="light"]').setValue(true)

    expect(wrapper.emitted('update:modelValue')).toEqual([['light']])
  })

  it('renders a preview per option from the slot', async () => {
    const wrapper = await mountSuspended(ChoiceCards, {
      props: { name: 'theme', legend: 'Theme', options, modelValue: 'dark' },
      slots: { preview: ({ value }: { value: string }) => `preview-${value}` },
    })

    expect(wrapper.findAll('.preview').map(preview => preview.text())).toEqual(['preview-light', 'preview-dark'])
  })
})
