import { describe, expect, it } from 'vitest'
import { paletteEntries, recentProjects, searchEntries } from '../../../../app/utils/layout/search'
import { node, project } from '../../fixtures'

describe('search utils', () => {
  const tree = [
    node({ id: 'onypets', name: 'ONYPETS', path: '/dev/App/ONYPETS' }, [
      node({ id: 'api', name: 'onypets-api', path: '/dev/App/ONYPETS/onypets-api', parentId: 'onypets', tags: ['nestjs'], lastOpenedAt: '2026-12-05T10:00:00.000Z' }),
      node({ id: 'web', name: 'onypets-web', path: '/dev/App/ONYPETS/onypets-web', parentId: 'onypets' }),
    ]),
    node({ id: 'hangar', name: 'hangar', path: '/dev/tools/hangar', pinned: true }),
    node({ id: 'api-gateway', name: 'api-gateway', path: '/dev/api-gateway', lastOpenedAt: '2026-12-06T10:00:00.000Z' }),
  ]
  const entries = paletteEntries(tree)
  const ids = (query: string) => searchEntries(entries, query, 10).map(entry => entry.project.id)

  it('builds entries with their group trail', () => {
    expect(entries.map(entry => [entry.project.id, entry.trail, entry.group])).toEqual([
      ['onypets', [], true],
      ['api', ['ONYPETS'], false],
      ['web', ['ONYPETS'], false],
      ['hangar', [], false],
      ['api-gateway', [], false],
    ])
  })

  it('lists pinned then recently opened projects for an empty query', () => {
    expect(ids('')).toEqual(['hangar', 'api-gateway', 'api', 'onypets', 'web'])
  })

  it('ranks name prefixes before word prefixes', () => {
    expect(ids('api')).toEqual(['api-gateway', 'api'])
  })

  it('matches tags, group names and paths', () => {
    expect(ids('nest')).toEqual(['api'])
    expect(ids('onypets').slice(0, 1)).toEqual(['onypets'])
    expect(ids('tools')).toEqual(['hangar'])
  })

  it('is case insensitive and limits the results', () => {
    expect(searchEntries(entries, 'ONYPETS-', 1).map(entry => entry.project.id)).toEqual(['api'])
  })

  it('returns nothing when no project matches', () => {
    expect(ids('zzz')).toEqual([])
  })

  it('lists recently opened projects, most recent first', () => {
    const projects = [
      project({ id: 'old', lastOpenedAt: '2026-12-01T10:00:00.000Z' }),
      project({ id: 'never' }),
      project({ id: 'new', lastOpenedAt: '2026-12-06T10:00:00.000Z' }),
    ]

    expect(recentProjects(projects, 5).map(item => item.id)).toEqual(['new', 'old'])
    expect(recentProjects(projects, 1).map(item => item.id)).toEqual(['new'])
  })
})
