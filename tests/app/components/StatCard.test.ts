import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import StatCard from '../../../app/components/StatCard.vue'

const props = { label: 'Projects', value: 1200, hint: 'Registered', accent: 'red' }

describe('StatCard', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('counts up to the value', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    const wrapper = await mountSuspended(StatCard, { props })

    await vi.waitFor(() => expect(wrapper.find('.stat-value').text()).toBe('1,200'), { timeout: 2000 })
  })

  it('shows the value at once when motion is reduced, and follows changes', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const wrapper = await mountSuspended(StatCard, { props })

    expect(wrapper.find('.stat-value').text()).toBe('1,200')
    await wrapper.setProps({ value: 7 })
    expect(wrapper.find('.stat-value').text()).toBe('7')
  })
})
