import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ActivityStatusChip from '../../../../../app/components/workspace/stats/ActivityStatusChip.vue'

describe('ActivityStatusChip', () => {
  it('labels the status with its color and explains it', async () => {
    const wrapper = await mountSuspended(ActivityStatusChip, { props: { status: 'dormant' } })

    expect(wrapper.text()).toBe('Dormant')
    expect(wrapper.attributes('title')).toBe('Last activity 2 to 6 months ago')
    expect(wrapper.find('.chip-dot').attributes('style')).toContain('var(--activity-dormant)')
  })
})
