import { mountSuspended } from '@nuxt/test-utils/runtime'
import { LayoutGrid, Rows3 } from 'lucide-vue-next'
import { describe, expect, it } from 'vitest'
import SegmentedControl from '../../../../app/components/ui/SegmentedControl.vue'

const options = [
  { value: 'table', label: 'Table', icon: Rows3 },
  { value: 'cards', label: 'Cards', icon: LayoutGrid },
]

describe('SegmentedControl', () => {
  it('marks the selected option', async () => {
    const wrapper = await mountSuspended(SegmentedControl, { props: { label: 'View', options, modelValue: 'cards' } })

    expect(wrapper.findAll('[role="radio"]').map(option => option.attributes('aria-checked'))).toEqual(['false', 'true'])
  })

  it('emits the clicked option', async () => {
    const wrapper = await mountSuspended(SegmentedControl, { props: { label: 'View', options, modelValue: 'table' } })

    await wrapper.find('[data-value="cards"]').trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([['cards']])
  })
})
