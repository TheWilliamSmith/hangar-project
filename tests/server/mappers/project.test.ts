import { describe, expect, it } from 'vitest'
import { parseTags, serializeTags, toProject, toProjectTree } from '../../../server/mappers/project'
import type { ProjectRecord } from '../../../server/types/project'

function record(overrides: Partial<ProjectRecord>): ProjectRecord {
  return {
    id: 'id',
    name: 'name',
    path: '/dev/name',
    parentId: null,
    pinned: false,
    tags: '',
    lastOpenedAt: null,
    createdAt: new Date('2026-12-01T10:00:00.000Z'),
    updatedAt: new Date('2026-12-02T10:00:00.000Z'),
    ...overrides,
  }
}

describe('project mapper', () => {
  it('round-trips tags', () => {
    expect(parseTags(serializeTags(['nuxt', 'docker']))).toEqual(['nuxt', 'docker'])
    expect(parseTags('')).toEqual([])
  })

  it('serializes dates as ISO strings', () => {
    expect(toProject(record({ lastOpenedAt: new Date('2026-12-03T10:00:00.000Z') }))).toMatchObject({
      lastOpenedAt: '2026-12-03T10:00:00.000Z',
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-02T10:00:00.000Z',
    })
  })

  it('nests sub-groups at any depth', () => {
    const tree = toProjectTree([
      record({ id: 'a' }),
      record({ id: 'a1', parentId: 'a' }),
      record({ id: 'a11', parentId: 'a1' }),
    ])

    expect(tree[0]?.children[0]?.children.map(child => child.id)).toEqual(['a11'])
  })

  it('nests children under their group and keeps the order', () => {
    const tree = toProjectTree([
      record({ id: 'b', name: 'b' }),
      record({ id: 'b1', name: 'b1', parentId: 'b' }),
      record({ id: 'a', name: 'a' }),
    ])

    expect(tree.map(node => [node.id, node.children.map(child => child.id)])).toEqual([
      ['b', ['b1']],
      ['a', []],
    ])
  })
})
