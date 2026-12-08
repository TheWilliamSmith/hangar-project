import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import TagFilter from '../../../../../app/components/project/list/TagFilter.vue'

describe('TagFilter', () => {
  it('lists every tag with its count and clears the filter', async () => {
    const wrapper = await mountSuspended(TagFilter, {
      props: { tags: [{ tag: 'vue', count: 2 }, { tag: 'api', count: 1 }], active: true },
      route: '/?tags=vue',
    })

    expect(wrapper.findAll('[data-testid="tag-chip"]').map(chip => chip.text())).toEqual(['vue 2', 'api 1'])
    await wrapper.find('[data-testid="clear-tags"]').trigger('click')
    expect(wrapper.emitted('clear')).toHaveLength(1)
  })

  it('hides the clear button without a filter and the whole bar without tags', async () => {
    const idle = await mountSuspended(TagFilter, { props: { tags: [{ tag: 'vue', count: 1 }], active: false } })
    const empty = await mountSuspended(TagFilter, { props: { tags: [], active: false } })

    expect(idle.find('[data-testid="clear-tags"]').exists()).toBe(false)
    expect(empty.find('[data-testid="tag-filter"]').exists()).toBe(false)
  })
})
