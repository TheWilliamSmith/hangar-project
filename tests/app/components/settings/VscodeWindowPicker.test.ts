import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { readBody } from 'h3'
import { describe, expect, it, vi } from 'vitest'
import VscodeWindowPicker from '../../../../app/components/settings/VscodeWindowPicker.vue'

const saved: unknown[] = []

registerEndpoint('/api/settings', {
  method: 'GET',
  handler: () => ({ vscodeWindow: 'current' }),
})
registerEndpoint('/api/settings', {
  method: 'PATCH',
  handler: async (event) => {
    const body = await readBody(event)
    saved.push(body)
    return { vscodeWindow: body.vscodeWindow }
  },
})

describe('VscodeWindowPicker', () => {
  it('shows the stored choice and saves a new one', async () => {
    const wrapper = await mountSuspended(VscodeWindowPicker)
    await vi.waitFor(() => expect(wrapper.find('input:checked').attributes('value')).toBe('current'))

    await wrapper.find('input[value="new"]').setValue(true)

    await vi.waitFor(() => expect(saved).toEqual([{ vscodeWindow: 'new' }]))
    await vi.waitFor(() => expect(wrapper.find('.choice.selected').attributes('data-value')).toBe('new'))
  })
})
