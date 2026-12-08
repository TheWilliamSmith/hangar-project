import { describe, expect, it } from 'vitest'
import { useCookieList } from '../../../../app/composables/ui/useCookieList'

const PAGES = ['changes', 'running', 'stats'] as const

describe('useCookieList', () => {
  it('starts on the fallback and stores the choices in their canonical order', () => {
    const pages = useCookieList('test-pages', PAGES, PAGES)
    expect(pages.value).toEqual(['changes', 'running', 'stats'])

    pages.value = ['stats', 'changes']

    expect(useCookieList('test-pages', PAGES, PAGES).value).toEqual(['changes', 'stats'])
  })

  it('keeps an empty list and drops unknown values', () => {
    const pages = useCookieList<string>('test-empty', PAGES, PAGES)

    pages.value = []
    expect(useCookieList('test-empty', PAGES, PAGES).value).toEqual([])

    pages.value = ['running', 'graphs']
    expect(useCookieList('test-empty', PAGES, PAGES).value).toEqual(['running'])
  })
})
