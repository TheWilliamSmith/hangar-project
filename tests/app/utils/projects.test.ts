import { describe, expect, it } from 'vitest'
import {
  computeProjectStats,
  errorMessage,
  flattenProjects,
  folderName,
  formatRelativeTime,
  parseTagInput,
} from '../../../app/utils/projects'
import { node, project } from '../fixtures'

const now = new Date('2026-12-06T12:00:00.000Z')

describe('project utils', () => {
  const tree = [
    node({ id: 'group', name: 'group', pinned: true }, [
      project({ id: 'api', parentId: 'group', lastOpenedAt: '2026-12-05T12:00:00.000Z' }),
      project({ id: 'web', parentId: 'group', lastOpenedAt: '2026-11-20T12:00:00.000Z' }),
    ]),
    node({ id: 'solo', pinned: true }),
  ]

  it('flattens groups and their children', () => {
    expect(flattenProjects(tree).map(item => item.id)).toEqual(['group', 'api', 'web', 'solo'])
  })

  it('computes dashboard stats', () => {
    expect(computeProjectStats(tree, now)).toEqual({ projects: 4, groups: 1, pinned: 2, openedThisWeek: 1 })
  })

  it('parses tags separated by commas or spaces', () => {
    expect(parseTagInput(' nuxt, docker  api,,')).toEqual(['nuxt', 'docker', 'api'])
    expect(parseTagInput('   ')).toEqual([])
  })

  it('returns the last folder of a path', () => {
    expect(folderName('/Users/dev/hangar/')).toBe('hangar')
  })

  it.each([
    ['2026-12-06T11:59:30.000Z', 'just now'],
    ['2026-12-06T11:55:00.000Z', '5 min. ago'],
    ['2026-12-06T09:00:00.000Z', '3 hr. ago'],
    ['2026-12-05T12:00:00.000Z', 'yesterday'],
    ['2026-12-01T12:00:00.000Z', '5 days ago'],
  ])('formats %s as %s', (date, expected) => {
    expect(formatRelativeTime(date, now)).toBe(expected)
  })

  it('reads the API error message first', () => {
    expect(errorMessage({ data: { message: 'Path does not exist' } })).toBe('Path does not exist')
    expect(errorMessage(new Error('Network error'))).toBe('Network error')
    expect(errorMessage(null)).toBe('Something went wrong')
  })
})
