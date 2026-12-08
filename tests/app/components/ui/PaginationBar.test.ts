import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import PaginationBar from '../../../../app/components/ui/PaginationBar.vue'

function mount(page: number, pages: number) {
  return mountSuspended(PaginationBar, {
    props: { page, pages, label: 'Scripts', range: { first: (page - 1) * 10 + 1, last: Math.min(page * 10, 15), total: 15 } },
  })
}

describe('PaginationBar', () => {
  it('stays hidden with a single page', async () => {
    const wrapper = await mount(1, 1)

    expect(wrapper.find('[data-testid="pagination"]').exists()).toBe(false)
  })

  it('shows the range and moves to the next page', async () => {
    const wrapper = await mount(1, 2)

    expect(wrapper.find('[data-testid="pagination"]').attributes('aria-label')).toBe('Scripts pages')
    expect(wrapper.find('.pagination-range').text()).toBe('1–10 of 15')
    expect(wrapper.find('.pagination-page').text()).toBe('1 / 2')
    expect(wrapper.find('[data-testid="previous-page"]').attributes('disabled')).toBeDefined()

    await wrapper.find('[data-testid="next-page"]').trigger('click')

    expect(wrapper.emitted('update:page')).toEqual([[2]])
  })

  it('moves back from the last page', async () => {
    const wrapper = await mount(2, 2)

    expect(wrapper.find('[data-testid="next-page"]').attributes('disabled')).toBeDefined()

    await wrapper.find('[data-testid="previous-page"]').trigger('click')

    expect(wrapper.emitted('update:page')).toEqual([[1]])
  })
})
