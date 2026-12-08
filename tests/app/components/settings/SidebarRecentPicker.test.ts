import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import SidebarRecentPicker from '../../../../app/components/settings/SidebarRecentPicker.vue'

describe('SidebarRecentPicker', () => {
  afterEach(() => {
    useCookie('hangar-sidebar-recent').value = null
  })

  it('offers three sizes with 5 projects selected by default', async () => {
    const wrapper = await mountSuspended(SidebarRecentPicker)

    expect(wrapper.findAll('.label').map(label => label.text())).toEqual(['Hidden', '5 projects', '10 projects'])
    expect(wrapper.find('input:checked').attributes('value')).toBe('five')
  })

  it('draws each size with its own recent list', async () => {
    const wrapper = await mountSuspended(SidebarRecentPicker)

    const rows = wrapper.findAll('.choice').map(choice => choice.findAll('[data-testid="preview-recent"] .row').length)

    expect(rows).toEqual([0, 3, 6])
  })

  it('stores the chosen size', async () => {
    const wrapper = await mountSuspended(SidebarRecentPicker)

    await wrapper.find('input[value="hidden"]').setValue(true)

    expect(useCookie('hangar-sidebar-recent').value).toBe('hidden')
    expect(wrapper.find('.choice.selected .label').text()).toBe('Hidden')
  })
})
