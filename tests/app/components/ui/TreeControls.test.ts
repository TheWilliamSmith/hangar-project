import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import TreeControls from '../../../../app/components/ui/TreeControls.vue'

describe('TreeControls', () => {
  it('emits expand-all and collapse-all', async () => {
    const wrapper = await mountSuspended(TreeControls, { props: { canExpand: true, canCollapse: true } })

    await wrapper.find('[aria-label="Expand all groups"]').trigger('click')
    await wrapper.find('[aria-label="Collapse all groups"]').trigger('click')

    expect(wrapper.emitted('expand-all')).toHaveLength(1)
    expect(wrapper.emitted('collapse-all')).toHaveLength(1)
  })

  it('disables the actions that would change nothing', async () => {
    const wrapper = await mountSuspended(TreeControls, { props: { canExpand: false, canCollapse: true } })

    expect(wrapper.find('[aria-label="Expand all groups"]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('[aria-label="Collapse all groups"]').attributes('disabled')).toBeUndefined()
  })
})
