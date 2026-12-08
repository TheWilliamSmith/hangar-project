import type { PageRange } from '../../types/ui/pagination'

export const PAGE_SIZE = 10

export function pageCount(total: number, size = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(total / size))
}

export function clampPage(page: number, pages: number): number {
  return Math.min(Math.max(1, Math.trunc(page) || 1), pages)
}

export function pageOffset(page: number, size = PAGE_SIZE): number {
  return (page - 1) * size
}

export function pageItems<T>(items: readonly T[], page: number, size = PAGE_SIZE): T[] {
  const start = pageOffset(page, size)
  return items.slice(start, start + size)
}

export function pageRange(total: number, page: number, size = PAGE_SIZE): PageRange {
  const first = Math.min(total, pageOffset(page, size) + 1)
  return { first, last: Math.min(total, pageOffset(page, size) + size), total }
}
