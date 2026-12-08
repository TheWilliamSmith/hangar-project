import { describe, expect, it } from 'vitest'
import { filterByTags, hasAllTags, parseTagQuery, serializeTagQuery, tagCounts, toggledTags } from '../../../../app/utils/project/tags'
import { node, project } from '../../fixtures'

const tree = [
  node({ id: 'work', name: 'work', tags: ['client'] }, [
    node({ id: 'api', name: 'api', parentId: 'work', tags: ['api'] }),
  ]),
  node({ id: 'side', name: 'side' }, [
    node({ id: 'blog', name: 'blog', parentId: 'side', tags: ['vue', 'perso'] }),
    node({ id: 'shop', name: 'shop', parentId: 'side', tags: ['vue'] }),
  ]),
]

describe('tag utils', () => {
  it('reads selected tags from the URL and drops invalid ones', () => {
    expect(parseTagQuery('vue,api')).toEqual(['vue', 'api'])
    expect(parseTagQuery(['vue', 'Perso,vue'])).toEqual(['vue', 'perso'])
    expect(parseTagQuery('vue,<script>,,a b')).toEqual(['vue'])
    expect(parseTagQuery(undefined)).toEqual([])
    expect(parseTagQuery(Array.from({ length: 30 }, (_, index) => `t${index}`).join(','))).toHaveLength(20)
  })

  it('writes the selected tags back to the URL', () => {
    expect(serializeTagQuery(['vue', 'api'])).toBe('vue,api')
    expect(serializeTagQuery([])).toBeUndefined()
  })

  it('toggles a tag in the selection', () => {
    expect(toggledTags(['vue'], 'api')).toEqual(['vue', 'api'])
    expect(toggledTags(['vue', 'api'], 'vue')).toEqual(['api'])
  })

  it('keeps projects that have every selected tag', () => {
    expect(hasAllTags(project({ tags: ['vue', 'perso'] }), ['vue', 'perso'])).toBe(true)
    expect(hasAllTags(project({ tags: ['vue'] }), ['vue', 'perso'])).toBe(false)
    expect(hasAllTags(project(), [])).toBe(true)
  })

  it('filters the tree and keeps the groups of matching projects', () => {
    const names = (nodes: typeof tree): unknown => nodes.map(item => [item.name, names(item.children)])

    expect(filterByTags(tree, [])).toBe(tree)
    expect(names(filterByTags(tree, ['vue']))).toEqual([['side', [['blog', []], ['shop', []]]]])
    expect(names(filterByTags(tree, ['vue', 'perso']))).toEqual([['side', [['blog', []]]]])
    expect(names(filterByTags(tree, ['client']))).toEqual([['work', [['api', []]]]])
  })

  it('counts the tags, most used first, and keeps selected tags no project has', () => {
    expect(tagCounts(tree, ['gone'])).toEqual([
      { tag: 'vue', count: 2 },
      { tag: 'api', count: 1 },
      { tag: 'client', count: 1 },
      { tag: 'perso', count: 1 },
      { tag: 'gone', count: 0 },
    ])
  })
})
