import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ThemeSwitcher from '../../../app/components/ThemeSwitcher.vue'

describe('ThemeSwitcher', () => {
  it('defaults to the system theme and stores the chosen one', async () => {
    const wrapper = await mountSuspended(ThemeSwitcher)

    expect(wrapper.find('[aria-checked="true"]').attributes('data-value')).toBe('system')
    await wrapper.find('[data-value="dark"]').trigger('click')

    expect(wrapper.find('[aria-checked="true"]').attributes('data-value')).toBe('dark')
    expect(useCookie('hangar-theme').value).toBe('dark')
  })
})
