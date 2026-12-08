import { afterEach, describe, expect, it } from 'vitest'
import { useTagFilter } from '../../../../app/composables/project/useTagFilter'

describe('useTagFilter', () => {
  afterEach(async () => {
    await useRouter().replace('/')
  })

  it('reads the selected tags and toggles them while keeping the search', async () => {
    await useRouter().replace('/?q=api&tags=vue,api')
    const filter = useTagFilter()

    expect(filter.selected.value).toEqual(['vue', 'api'])
    expect(filter.isSelected('vue')).toBe(true)
    expect(filter.toggleLocation('vue')).toEqual({ path: '/', query: { q: 'api', tags: 'api' } })
    expect(filter.toggleLocation('perso')).toEqual({ path: '/', query: { q: 'api', tags: 'vue,api,perso' } })
  })

  it('clears the tags and keeps the other parameters', async () => {
    await useRouter().replace('/?q=api&tags=vue')
    const filter = useTagFilter()

    await filter.clear()

    expect(useRoute().fullPath).toBe('/?q=api')
    expect(filter.selected.value).toEqual([])
  })

  it('ignores tags outside the projects page', async () => {
    await useRouter().replace('/stats?tags=vue')
    const filter = useTagFilter()

    expect(filter.selected.value).toEqual([])
    expect(filter.toggleLocation('api')).toEqual({ path: '/', query: { tags: 'api' } })
  })
})
