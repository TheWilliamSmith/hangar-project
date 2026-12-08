import { mountSuspended } from '@nuxt/test-utils/runtime'
import { beforeEach, describe, expect, it } from 'vitest'
import AccentPicker from '../../../../app/components/settings/AccentPicker.vue'

describe('AccentPicker', () => {
  beforeEach(() => {
    useCookie('hangar-accent').value = null
  })

  it('offers the presets with orange selected by default', async () => {
    const wrapper = await mountSuspended(AccentPicker)

    expect(wrapper.findAll('[data-testid="accent-preset"]')).toHaveLength(8)
    expect(wrapper.find('input[type="radio"]:checked').attributes('value')).toBe('orange')
    expect(wrapper.find('[data-testid="accent-custom"]').text()).toBe('Custom')
  })

  it('stores the chosen preset', async () => {
    const wrapper = await mountSuspended(AccentPicker)

    await wrapper.find('input[value="teal"]').trigger('change')

    expect(useCookie('hangar-accent').value).toBe('teal')
    expect(wrapper.find('.swatch.selected').text()).toBe('Teal')
  })

  it('stores a custom color in lowercase', async () => {
    const wrapper = await mountSuspended(AccentPicker)
    const input = wrapper.find('input[type="color"]')

    await input.setValue('#12ABEF')

    expect(useCookie('hangar-accent').value).toBe('#12abef')
    expect(wrapper.find('[data-testid="accent-custom"]').classes()).toContain('selected')
    expect(wrapper.find('[data-testid="accent-custom"]').text()).toBe('#12ABEF')
  })

  it('falls back to orange when the cookie holds an invalid value', async () => {
    useCookie('hangar-accent').value = 'red;}body{display:none'
    const wrapper = await mountSuspended(AccentPicker)

    expect(wrapper.find('input[type="radio"]:checked').attributes('value')).toBe('orange')
  })
})
