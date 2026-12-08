import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import LaunchToast from '../../../../app/components/layout/LaunchToast.vue'

describe('LaunchToast', () => {
  afterEach(() => {
    useState<string | null>('launch-error').value = null
    useState<string | null>('launch-notice').value = null
    vi.useRealTimers()
  })

  it('confirms a launch, then hides itself', async () => {
    vi.useFakeTimers()
    const wrapper = await mountSuspended(LaunchToast)

    useState<string | null>('launch-notice').value = 'Opening api in VS Code'
    await nextTick()

    expect(wrapper.find('[role="status"]').text()).toContain('Opening api in VS Code')
    vi.advanceTimersByTime(2500)
    expect(useState('launch-notice').value).toBeNull()
  })

  it('shows an error first and dismisses on click', async () => {
    const wrapper = await mountSuspended(LaunchToast)

    useState<string | null>('launch-notice').value = 'Opening api in VS Code'
    useState<string | null>('launch-error').value = 'Path does not exist'
    await nextTick()

    expect(wrapper.find('[role="alert"]').text()).toContain('Could not open the project: Path does not exist')
    await wrapper.find('button[aria-label="Dismiss"]').trigger('click')
    expect(useState('launch-error').value).toBeNull()
    expect(useState('launch-notice').value).toBeNull()
  })
})
