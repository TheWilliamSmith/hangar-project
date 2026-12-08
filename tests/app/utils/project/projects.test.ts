import { describe, expect, it } from 'vitest'
import { ancestorsOf, archivedCount, cardGroups, cardOrder, computeProjectStats, descendantIds, displayPath, filterProjectTree, filterTree, findProject, flattenProjects, folderName, groupIds, groupOptions, isArchived, parseTagInput, projectMeta, projectPagePath, relativePath, sortProjectTree, withoutArchived } from '../../../../app/utils/project/projects'
import { flattenTree } from '../../../../app/utils/ui/tree'
import { node, project } from '../../fixtures'

const now = new Date('2026-12-06T12:00:00.000Z')

describe('project utils', () => {
  const tree = [
    node({ id: 'group', name: 'group', path: '/dev/group', pinned: true }, [
      node({ id: 'api', name: 'api', path: '/dev/group/api', parentId: 'group', lastOpenedAt: '2026-12-05T12:00:00.000Z' }),
      node({ id: 'web', name: 'web', path: '/dev/group/web', parentId: 'group', lastOpenedAt: '2026-11-20T12:00:00.000Z' }, [
        node({ id: 'ui', name: 'ui', path: '/dev/group/web/ui', parentId: 'web', tags: ['vue'] }),
      ]),
    ]),
    node({ id: 'solo', name: 'solo', path: '/dev/solo', pinned: true }),
  ]

  it('flattens the tree in display order with depth', () => {
    expect(flattenTree(tree).map(item => [item.node.id, item.depth])).toEqual([
      ['group', 0],
      ['api', 1],
      ['web', 1],
      ['ui', 2],
      ['solo', 0],
    ])
    expect(flattenProjects(tree).map(item => item.id)).toEqual(['group', 'api', 'web', 'ui', 'solo'])
  })

  it('finds a project and its descendants at any depth', () => {
    const group = findProject(tree, 'group')

    expect(findProject(tree, 'ui')?.name).toBe('ui')
    expect(findProject(tree, 'missing')).toBeNull()
    expect(group && descendantIds(group)).toEqual(['api', 'web', 'ui'])
  })

  it('lists the ids of every group at any depth', () => {
    expect(groupIds(tree)).toEqual(['group', 'web'])
  })

  it('computes dashboard stats', () => {
    expect(computeProjectStats(tree, now)).toEqual({ projects: 5, groups: 2, pinned: 2, openedThisWeek: 1 })
  })

  it('lists group options in tree order with their path and parent trail', () => {
    expect(groupOptions(tree, null).map(option => [option.name, option.trail])).toEqual([
      ['group', []],
      ['api', ['group']],
      ['web', ['group']],
      ['ui', ['group', 'web']],
      ['solo', []],
    ])
    expect(groupOptions(tree, null)[3]?.path).toBe('/dev/group/web/ui')
  })

  it('excludes the edited project and its descendants from group options', () => {
    expect(groupOptions(tree, 'web').map(option => option.id)).toEqual(['group', 'api', 'solo'])
  })

  it('filters any tree with a predicate', () => {
    expect(flattenProjects(filterTree(tree, project => project.id === 'ui')).map(item => item.id)).toEqual(['group', 'web', 'ui'])
    expect(filterTree(tree, () => false)).toEqual([])
  })

  it('keeps the whole tree for an empty query', () => {
    expect(filterProjectTree(tree, '  ')).toBe(tree)
  })

  it('keeps the ancestors of a match and drops other branches', () => {
    const result = filterProjectTree(tree, 'VUE')

    expect(flattenTree(result).map(item => item.node.id)).toEqual(['group', 'web', 'ui'])
  })

  it('keeps every child of a matching group', () => {
    expect(flattenProjects(filterProjectTree(tree, 'group')).map(item => item.id)).toEqual(['group', 'api', 'web', 'ui'])
  })

  it('matches extra terms such as stack labels', () => {
    const stacks: Record<string, string[]> = { api: ['Docker'] }
    const result = filterProjectTree(tree, 'docker', project => stacks[project.id] ?? [])

    expect(flattenProjects(result).map(item => item.id)).toEqual(['group', 'api'])
  })

  it('matches the path', () => {
    expect(flattenProjects(filterProjectTree(tree, '/dev/solo')).map(item => item.id)).toEqual(['solo'])
  })

  it('shortens a path relative to its group', () => {
    expect(relativePath('/dev/group/web/ui', '/dev/group')).toBe('web/ui')
    expect(relativePath('/dev/groupie', '/dev/group')).toBe('/dev/groupie')
    expect(relativePath('/dev/solo', null)).toBe('/dev/solo')
  })

  it('builds the details page path and the ancestors of a project', () => {
    expect(projectPagePath('a b/c')).toBe('/projects/a%20b%2Fc')
    expect(ancestorsOf(tree, 'ui').map(ancestor => ancestor.id)).toEqual(['group', 'web'])
    expect(ancestorsOf(tree, 'group')).toEqual([])
    expect(ancestorsOf(tree, 'unknown')).toEqual([])
  })

  it('parses tags separated by commas or spaces', () => {
    expect(parseTagInput(' nuxt, docker  api,,')).toEqual(['nuxt', 'docker', 'api'])
    expect(parseTagInput('   ')).toEqual([])
  })

  it('returns the last folder of a path', () => {
    expect(folderName('/Users/dev/hangar/')).toBe('hangar')
  })

  it.each([
    ['/Users/dev/perso/hangar', '~/perso/hangar'],
    ['/home/dev/code', '~/code'],
    ['/Users/dev', '~'],
    ['/srv/projects/api', '/srv/projects/api'],
    ['/Users/devops-tools', '~'],
  ])('displays %s as %s', (path, expected) => {
    expect(displayPath(path)).toBe(expected)
  })

  it('describes the branch and last opening of a project', () => {
    const now = new Date('2026-12-06T12:00:00.000Z')
    const opened = project({ lastOpenedAt: '2026-12-06T11:30:00.000Z' })

    const options = { branch: 'main', opened: true, now, dates: 'relative' as const }

    expect(projectMeta(opened, options)).toBe('main · opened 30 min. ago')
    expect(projectMeta(opened, { ...options, branch: null })).toBe('opened 30 min. ago')
    expect(projectMeta(project(), { ...options, branch: 'dev' })).toBe('dev · never opened')
  })

  it('shows only the details asked for, with absolute dates on demand', () => {
    const now = new Date('2026-12-06T12:00:00.000Z')
    const opened = project({ lastOpenedAt: '2026-12-06T11:30:00.000Z' })

    expect(projectMeta(opened, { branch: null, opened: false, now, dates: 'relative' })).toBe('')
    expect(projectMeta(opened, { branch: 'main', opened: false, now, dates: 'relative' })).toBe('main')
    expect(projectMeta(opened, { branch: null, opened: true, now, dates: 'absolute' })).toMatch(/^opened Dec 6, \d{2}:30$/)
  })

  it('sorts each level with pinned projects first', () => {
    const nodes = [
      node({ id: 'b', name: 'beta', createdAt: '2026-01-03T00:00:00.000Z', lastOpenedAt: '2026-12-01T00:00:00.000Z' }),
      node({ id: 'a', name: 'alpha', createdAt: '2026-01-01T00:00:00.000Z', lastOpenedAt: null }, [
        node({ id: 'a2', name: 'zeta', createdAt: '2026-01-05T00:00:00.000Z' }),
        node({ id: 'a1', name: 'eta', createdAt: '2026-01-04T00:00:00.000Z' }),
      ]),
      node({ id: 'p', name: 'pinned', pinned: true, createdAt: '2025-01-01T00:00:00.000Z' }),
      node({ id: 'c', name: 'gamma', createdAt: '2026-01-02T00:00:00.000Z', lastOpenedAt: '2026-12-05T00:00:00.000Z' }),
    ]
    const ids = (sort: 'name' | 'opened' | 'created') => sortProjectTree(nodes, sort).map(item => item.id)

    expect(ids('name')).toEqual(['p', 'a', 'b', 'c'])
    expect(ids('opened')).toEqual(['p', 'c', 'b', 'a'])
    expect(ids('created')).toEqual(['p', 'b', 'c', 'a'])
    expect(sortProjectTree(nodes, 'name')[1]?.children.map(item => item.id)).toEqual(['a1', 'a2'])
    expect(sortProjectTree(nodes, 'created')[3]?.children.map(item => item.id)).toEqual(['a2', 'a1'])
  })

  it('lists the cards in the order they appear, skipping collapsed groups', () => {
    const ids = (collapsed: string[]) => cardOrder(cardGroups(tree), new Set(collapsed)).map(item => item.id)

    expect(ids([])).toEqual(['group', 'web', 'ui', 'api', 'solo'])
    expect(ids(['web'])).toEqual(['group', 'web', 'api', 'solo'])
    expect(ids(['group'])).toEqual(['group', 'solo'])
  })

  it('hides archived projects with their sub-projects and counts them', () => {
    const archived = '2026-12-08T09:00:00.000Z'
    const withArchive = [
      node({ id: 'group', name: 'group', path: '/dev/group' }, [
        node({ id: 'api', name: 'api', path: '/dev/group/api', parentId: 'group', archivedAt: archived }),
        node({ id: 'web', name: 'web', path: '/dev/group/web', parentId: 'group' }),
      ]),
      node({ id: 'old', name: 'old', path: '/dev/old', archivedAt: archived }, [
        node({ id: 'kept', name: 'kept', path: '/dev/old/kept', parentId: 'old' }),
      ]),
    ]

    expect(isArchived(project({ archivedAt: archived }))).toBe(true)
    expect(isArchived(project())).toBe(false)
    expect(flattenProjects(withoutArchived(withArchive)).map(item => item.id)).toEqual(['group', 'web'])
    expect(archivedCount(withArchive)).toBe(2)
    expect(withoutArchived(tree)).toEqual(tree)
  })

  it('turns the tree into nested card groups with totals', () => {
    type Shape = { group: string | null, projects: string[], total: number, children: Shape[] }
    const shape = (entries: ReturnType<typeof cardGroups>): Shape[] => entries.map(entry => ({
      group: entry.group?.id ?? null,
      projects: entry.projects.map(item => item.id),
      total: entry.total,
      children: shape(entry.children),
    }))

    expect(shape(cardGroups(tree))).toEqual([
      { group: 'group', projects: ['api'], total: 2, children: [
        { group: 'web', projects: ['ui'], total: 1, children: [] },
      ] },
      { group: null, projects: ['solo'], total: 1, children: [] },
    ])
  })

  it('keeps groups that only hold sub-groups so nesting stays intact', () => {
    const leaf = node({ id: 'leaf' })
    const inner = node({ id: 'inner', name: 'inner' }, [leaf])
    const middle = node({ id: 'middle', name: 'middle' }, [inner])

    const [root] = cardGroups([node({ id: 'root', name: 'root' }, [middle])])
    expect(root?.children.map(child => [child.group?.id, child.projects.length, child.total])).toEqual([['middle', 0, 1]])
    expect(root?.children[0]?.children[0]?.group?.id).toBe('inner')
  })
})
