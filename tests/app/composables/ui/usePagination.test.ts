import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { usePagination } from '../../../../app/composables/ui/usePagination'

const numbers = (count: number) => Array.from({ length: count }, (_, index) => index + 1)

describe('usePagination', () => {
  it('shows the items of the current page', () => {
    const pagination = usePagination(numbers(14))

    expect(pagination.pages.value).toBe(2)
    expect(pagination.visible.value).toEqual(numbers(10))
    pagination.page.value = 2
    expect(pagination.offset.value).toBe(10)
    expect(pagination.visible.value).toEqual([11, 12, 13, 14])
    expect(pagination.range.value).toEqual({ first: 11, last: 14, total: 14 })
  })

  it('moves back to the last page when the items shrink', async () => {
    const items = ref(numbers(25))
    const pagination = usePagination(items)
    pagination.page.value = 3

    items.value = numbers(12)
    await nextTick()

    expect(pagination.page.value).toBe(2)
    expect(pagination.visible.value).toEqual([11, 12])
  })

  it('remembers once the user changed page', async () => {
    const pagination = usePagination(numbers(14))
    expect(pagination.browsed.value).toBe(false)

    pagination.page.value = 2
    await nextTick()

    expect(pagination.browsed.value).toBe(true)
  })
})
