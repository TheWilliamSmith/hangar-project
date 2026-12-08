import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ToggleSwitch from '../../../../app/components/ui/ToggleSwitch.vue'

describe('ToggleSwitch', () => {
  it('reflects the value, forwards attributes to the checkbox and emits changes', async () => {
    const wrapper = await mountSuspended(ToggleSwitch, {
      props: { 'modelValue': false, 'aria-label': 'Show hidden' },
      slots: { default: () => 'Show hidden' },
    })
    const input = wrapper.find('input[type="checkbox"]')

    expect(input.attributes('aria-label')).toBe('Show hidden')
    expect((input.element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.text()).toBe('Show hidden')

    await input.setValue(true)

    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })
})
