import { describe, expect, it } from 'vitest'
import { filterByTags, hasAllTags, parseTagQuery, serializeTagQuery, splitTagInput, tagCounts, tagIssue, tagOptions, toggledTags } from '../../../../app/utils/project/tags'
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

  describe('tag picker', () => {
    const known = [{ tag: 'docker', count: 4 }, { tag: 'nuxt', count: 9 }, { tag: 'node', count: 2 }, { tag: 'api', count: 1 }]
    const names = (query: string, picked: string[] = []) => tagOptions(known, picked, query, 10).map(option => option.kind === 'create' ? `+${option.tag}` : option.tag)

    it('lists every tag by use when nothing is typed', () => {
      expect(names('')).toEqual(['nuxt', 'docker', 'node', 'api'])
    })

    it('ranks the closest tags first and marks the picked ones', () => {
      expect(names('do')).toEqual(['docker', '+do'])
      expect(names('nxt')).toEqual(['+nxt', 'nuxt'])
      expect(tagOptions(known, ['nuxt'], 'nu', 10)).toEqual([{ kind: 'tag', tag: 'nuxt', count: 9, picked: true }, { kind: 'create', tag: 'nu' }])
    })

    it('offers to create a new tag but never a duplicate or an invalid one', () => {
      expect(names('Redis')).toEqual(['+redis'])
      expect(names('nuxt')).toEqual(['nuxt'])
      expect(names('redis', ['redis'])).toEqual(['redis'])
      expect(names('a b!')).toEqual([])
    })

    it('explains why a typed tag is invalid', () => {
      expect(tagIssue('')).toBeNull()
      expect(tagIssue('nuxt')).toBeNull()
      expect(tagIssue('a+b')).toBe('Tags may only contain letters, digits, dots, dashes and underscores')
    })

    it('splits pasted text into complete tags and the part still being typed', () => {
      expect(splitTagInput(' nuxt, docker  api')).toEqual({ complete: ['nuxt', 'docker'], rest: 'api' })
      expect(splitTagInput('nuxt,')).toEqual({ complete: ['nuxt'], rest: '' })
      expect(splitTagInput('nu')).toEqual({ complete: [], rest: 'nu' })
    })
  })
})
