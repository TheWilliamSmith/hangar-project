import { computed, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import type { Pagination } from '../../types/ui/pagination'
import { clampPage, PAGE_SIZE, pageCount, pageItems, pageOffset, pageRange } from '../../utils/ui/pagination'

export function usePagination<T>(items: MaybeRefOrGetter<readonly T[]>, size = PAGE_SIZE): Pagination<T> {
  const page = ref(1)
  const browsed = ref(false)
  const total = computed(() => toValue(items).length)
  const pages = computed(() => pageCount(total.value, size))

  watch(pages, (count) => {
    page.value = clampPage(page.value, count)
  })

  watch(page, () => {
    browsed.value = true
  })

  const current = computed(() => clampPage(page.value, pages.value))

  return {
    page,
    browsed,
    pages,
    offset: computed(() => pageOffset(current.value, size)),
    visible: computed(() => pageItems(toValue(items), current.value, size)),
    range: computed(() => pageRange(total.value, current.value, size)),
  }
}
