import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ThemePicker from '../../../../app/components/settings/ThemePicker.vue'

describe('ThemePicker', () => {
  it('offers the three themes with the system one selected by default', async () => {
    const wrapper = await mountSuspended(ThemePicker)

    expect(wrapper.findAll('.label').map(label => label.text())).toEqual(['System', 'Light', 'Dark'])
    expect(wrapper.find('input:checked').attributes('value')).toBe('system')
  })

  it('stores the chosen theme', async () => {
    const wrapper = await mountSuspended(ThemePicker)

    await wrapper.find('input[value="dark"]').setValue(true)

    expect(useCookie('hangar-theme').value).toBe('dark')
    expect(wrapper.find('.choice.selected .label').text()).toBe('Dark')
  })
})
