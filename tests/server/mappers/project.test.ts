import { describe, expect, it } from 'vitest'
import { parseLinks, parseRunCommands, parseTags, serializeList, serializeTags, toProject, toProjectTree } from '../../../server/mappers/project'
import type { ProjectRecord } from '../../../server/types/project'

function record(overrides: Partial<ProjectRecord>): ProjectRecord {
  return {
    id: 'id',
    name: 'name',
    path: '/dev/name',
    parentId: null,
    pinned: false,
    hideChanges: false,
    tags: '',
    links: '',
    runCommands: '',
    notes: '',
    notesUpdatedAt: null,
    archivedAt: null,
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

  it('round-trips links and stores no links as an empty string', () => {
    const links = [
      { label: 'Local', url: 'http://localhost:3000/', icon: 'laptop' as const },
      { label: 'Board', url: 'https://linear.app/team/project/hangar', icon: 'linear' as const },
    ]

    expect(parseLinks(serializeList(links))).toEqual(links)
    expect(serializeList([])).toBe('')
    expect(parseLinks('')).toEqual([])
    expect(toProject(record({ links: serializeList(links) })).links).toEqual(links)
  })

  it('ignores stored links that are malformed or unsafe', () => {
    expect(parseLinks('{not json')).toEqual([])
    expect(parseLinks(JSON.stringify([{ label: 'x', url: 'javascript:alert(1)', icon: 'link' }]))).toEqual([])
    expect(parseLinks(JSON.stringify({ local: 'http://localhost:3000' }))).toEqual([])
  })

  it('round-trips run commands and drops unsafe stored ones', () => {
    expect(parseRunCommands(serializeList(['pnpm dev', 'docker compose up']))).toEqual(['pnpm dev', 'docker compose up'])
    expect(toProject(record({ runCommands: '' })).runCommands).toEqual([])
    expect(parseRunCommands(JSON.stringify(['pnpm dev\nrm -rf ~']))).toEqual([])
    expect(parseRunCommands('[broken')).toEqual([])
  })

  it('returns the notes and the date they were last edited', () => {
    expect(toProject(record({ notes: 'Fix the login bug', notesUpdatedAt: new Date('2026-12-04T10:00:00.000Z') }))).toMatchObject({
      notes: 'Fix the login bug',
      notesUpdatedAt: '2026-12-04T10:00:00.000Z',
    })
    expect(toProject(record({})).notesUpdatedAt).toBeNull()
  })

  it('returns when the project was archived', () => {
    expect(toProject(record({ archivedAt: new Date('2026-12-08T09:00:00.000Z') })).archivedAt).toBe('2026-12-08T09:00:00.000Z')
    expect(toProject(record({})).archivedAt).toBeNull()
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
