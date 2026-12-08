import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import SidebarPinnedPicker from '../../../../app/components/settings/SidebarPinnedPicker.vue'

describe('SidebarPinnedPicker', () => {
  afterEach(() => {
    useCookie('hangar-sidebar-pinned').value = null
  })

  it('shows the pinned list by default and draws it only when shown', async () => {
    const wrapper = await mountSuspended(SidebarPinnedPicker)

    expect(wrapper.findAll('.label').map(label => label.text())).toEqual(['Shown', 'Hidden'])
    expect(wrapper.find('input:checked').attributes('value')).toBe('shown')
    expect(wrapper.findAll('.choice').map(choice => choice.find('[data-testid="preview-pinned"]').exists())).toEqual([true, false])
  })

  it('stores the chosen visibility', async () => {
    const wrapper = await mountSuspended(SidebarPinnedPicker)

    await wrapper.find('input[value="hidden"]').setValue(true)

    expect(useCookie('hangar-sidebar-pinned').value).toBe('hidden')
  })
})
