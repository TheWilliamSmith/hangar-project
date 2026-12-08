import type { ComputedRef, Ref } from 'vue'

export interface PageRange {
  first: number
  last: number
  total: number
}

export interface Pagination<T> {
  page: Ref<number>
  browsed: Ref<boolean>
  pages: ComputedRef<number>
  offset: ComputedRef<number>
  visible: ComputedRef<T[]>
  range: ComputedRef<PageRange>
}
