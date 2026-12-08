import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ChartCard from '../../../../app/components/charts/ChartCard.vue'

describe('ChartCard', () => {
  it('titles the chart and renders its actions and body', async () => {
    const wrapper = await mountSuspended(ChartCard, {
      props: { title: 'Stack mix', subtitle: 'Share of projects' },
      slots: { default: () => 'chart', actions: () => 'live' },
    })

    expect(wrapper.find('.chart-title').text()).toBe('Stack mix')
    expect(wrapper.find('.chart-subtitle').text()).toBe('Share of projects')
    expect(wrapper.find('.chart-head').text()).toContain('live')
    expect(wrapper.text()).toContain('chart')
  })
})
