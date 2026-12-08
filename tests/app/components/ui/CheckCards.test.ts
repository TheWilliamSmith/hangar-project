import { mountSuspended } from '@nuxt/test-utils/runtime'
import { Moon, Sun } from 'lucide-vue-next'
import { describe, expect, it } from 'vitest'
import CheckCards from '../../../../app/components/ui/CheckCards.vue'

const options = [
  { value: 'light', label: 'Light', hint: 'Always light', icon: Sun },
  { value: 'dark', label: 'Dark', hint: 'Always dark', icon: Moon },
]

describe('CheckCards', () => {
  it('renders one checkbox card per option and marks the checked ones', async () => {
    const wrapper = await mountSuspended(CheckCards, { props: { name: 'modes', legend: 'Modes', options, modelValue: ['dark'] } })

    expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(2)
    expect(wrapper.findAll('.choice.selected').map(choice => choice.attributes('data-value'))).toEqual(['dark'])
    expect(wrapper.findAll('.check.on')).toHaveLength(1)
  })

  it('adds and removes options', async () => {
    const wrapper = await mountSuspended(CheckCards, { props: { name: 'modes', legend: 'Modes', options, modelValue: ['dark'] } })

    await wrapper.find('input[value="light"]').setValue(true)
    await wrapper.find('input[value="dark"]').setValue(false)

    expect(wrapper.emitted('update:modelValue')).toEqual([[['dark', 'light']], [['light']]])
  })
})
