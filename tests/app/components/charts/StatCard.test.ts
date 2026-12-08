import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import StatCard from '../../../../app/components/charts/StatCard.vue'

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

  it('shows a delta against the previous period instead of the hint', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const wrapper = await mountSuspended(StatCard, { props: { ...props, delta: -12.5, deltaLabel: 'vs previous 30d', trend: [1, 3, 2] } })

    const delta = wrapper.find('[data-testid="delta"]')
    expect(delta.text()).toBe('12.5%')
    expect(delta.classes()).toContain('bad')
    expect(wrapper.text()).toContain('vs previous 30d')
    expect(wrapper.text()).not.toContain('Registered')
    expect(wrapper.find('.spark').exists()).toBe(true)
  })

  it('reads a drop as good when down is good', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const wrapper = await mountSuspended(StatCard, { props: { ...props, delta: -5, upIsGood: false } })

    expect(wrapper.find('[data-testid="delta"]').classes()).toContain('good')
  })

  it('shows a meter', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const wrapper = await mountSuspended(StatCard, { props: { ...props, meter: 40 } })

    const meter = wrapper.find('[role="meter"]')
    expect(meter.attributes('aria-valuenow')).toBe('40')
    expect(meter.attributes('aria-label')).toBe('Projects: 40%')
    expect(wrapper.find('.spark').exists()).toBe(false)
  })
})
