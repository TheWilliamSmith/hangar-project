import { describe, expect, it } from 'vitest'
import { remoteIconOf } from '../../../app/utils/brand-icons'
import { isProjectAction, linkOfMenuKey, projectMenuItems } from '../../../app/utils/project-menu'
import {
  ancestorsOf,
  cardGroups,
  computeProjectStats,
  descendantIds,
  displayPath,
  errorMessage,
  filterProjectTree,
  findProject,
  flattenProjects,
  folderName,
  formatDateTime,
  formatRelativeTime,
  groupIds,
  groupOptions,
  parseTagInput,
  projectMeta,
  projectPagePath,
  relativePath,
} from '../../../app/utils/projects'
import { flattenTree } from '../../../app/utils/tree'
import { node, project } from '../fixtures'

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

  it('lists group options indented by depth', () => {
    expect(groupOptions(tree, null).map(option => option.label)).toEqual([
      'group',
      '\u00A0\u00A0\u00A0api',
      '\u00A0\u00A0\u00A0web',
      '\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0ui',
      'solo',
    ])
  })

  it('excludes the edited project and its descendants from group options', () => {
    expect(groupOptions(tree, 'web').map(option => option.id)).toEqual(['group', 'api', 'solo'])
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

  it('builds the project menu', () => {
    expect(projectMenuItems(project({ pinned: false })).map(item => item.key)).toEqual([
      'vscode',
      'warp-tab',
      'warp-window',
      'run',
      'details',
      'toggle-pin',
      'edit',
      'remove',
    ])
    expect(projectMenuItems(project({ pinned: false })).find(item => item.key === 'toggle-pin')).toMatchObject({ label: 'Pin', divider: true })
    expect(projectMenuItems(project({ pinned: true })).find(item => item.key === 'toggle-pin')?.label).toBe('Unpin')
    expect(isProjectAction('edit')).toBe(true)
    expect(isProjectAction('warp-window')).toBe(true)
    expect(isProjectAction('open')).toBe(false)
    expect(isProjectAction('remote')).toBe(true)
    expect(isProjectAction('details')).toBe(true)
    expect(isProjectAction('links')).toBe(false)
  })

  it('adds the saved links to the project menu', () => {
    const linked = project({
      links: [
        { label: 'Local', url: 'http://localhost:3000/', icon: 'laptop' },
        { label: 'Board', url: 'https://linear.app/t/p', icon: 'linear' },
      ],
    })
    const items = projectMenuItems(linked)

    expect(items.map(item => item.key)).toEqual(['vscode', 'warp-tab', 'warp-window', 'run', 'link:0', 'link:1', 'details', 'toggle-pin', 'edit', 'remove'])
    expect(items.find(item => item.key === 'link:1')?.label).toBe('Board')
    expect(linkOfMenuKey(linked, 'link:1')?.url).toBe('https://linear.app/t/p')
    expect(linkOfMenuKey(linked, 'link:9')).toBeNull()
    expect(linkOfMenuKey(linked, 'edit')).toBeNull()
  })

  it('builds the details page path and the ancestors of a project', () => {
    expect(projectPagePath('a b/c')).toBe('/projects/a%20b%2Fc')
    expect(ancestorsOf(tree, 'ui').map(ancestor => ancestor.id)).toEqual(['group', 'web'])
    expect(ancestorsOf(tree, 'group')).toEqual([])
    expect(ancestorsOf(tree, 'unknown')).toEqual([])
  })

  it('formats an absolute date', () => {
    expect(formatDateTime('2026-12-06T12:00:00.000Z')).toMatch(/Dec \d{1,2}, 2026/)
  })

  it('adds the remote repository to the menu when there is one', () => {
    const items = projectMenuItems(project(), { provider: 'gitlab', url: 'https://gitlab.com/me/hangar' })

    expect(items.map(item => item.key)).toEqual(['vscode', 'warp-tab', 'warp-window', 'run', 'remote', 'details', 'toggle-pin', 'edit', 'remove'])
    expect(items.find(item => item.key === 'remote')?.label).toBe('Open on GitLab')
    expect(items.find(item => item.key === 'remote')?.icon).toBe(remoteIconOf('gitlab'))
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

    expect(projectMeta(opened, 'main', now)).toBe('main · opened 30 min. ago')
    expect(projectMeta(opened, null, now)).toBe('opened 30 min. ago')
    expect(projectMeta(project(), 'dev', now)).toBe('dev · never opened')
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
