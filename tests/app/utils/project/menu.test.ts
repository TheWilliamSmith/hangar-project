import { describe, expect, it } from 'vitest'
import { remoteIconOf } from '../../../../app/utils/project/brand-icons'
import { isProjectAction, linkOfMenuKey, projectMenuItems } from '../../../../app/utils/project/menu'
import { project } from '../../fixtures'

describe('project menu', () => {
  it('builds the project menu', () => {
    expect(projectMenuItems(project({ pinned: false })).map(item => item.key)).toEqual([
      'vscode',
      'warp-tab',
      'warp-window',
      'run',
      'details',
      'toggle-pin',
      'toggle-archive',
      'edit',
      'remove',
    ])
    expect(projectMenuItems(project({ pinned: false })).find(item => item.key === 'toggle-pin')).toMatchObject({ label: 'Pin', divider: true })
    expect(projectMenuItems(project({ pinned: true })).find(item => item.key === 'toggle-pin')?.label).toBe('Unpin')
    expect(projectMenuItems(project()).find(item => item.key === 'toggle-archive')?.label).toBe('Archive')
    expect(projectMenuItems(project({ archivedAt: '2026-12-08T09:00:00.000Z' })).find(item => item.key === 'toggle-archive')?.label).toBe('Unarchive')
    expect(isProjectAction('toggle-archive')).toBe(true)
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

    expect(items.map(item => item.key)).toEqual(['vscode', 'warp-tab', 'warp-window', 'run', 'link:0', 'link:1', 'details', 'toggle-pin', 'toggle-archive', 'edit', 'remove'])
    expect(items.find(item => item.key === 'link:1')?.label).toBe('Board')
    expect(linkOfMenuKey(linked, 'link:1')?.url).toBe('https://linear.app/t/p')
    expect(linkOfMenuKey(linked, 'link:9')).toBeNull()
    expect(linkOfMenuKey(linked, 'edit')).toBeNull()
  })

  it('adds the remote repository to the menu when there is one', () => {
    const items = projectMenuItems(project(), { provider: 'gitlab', url: 'https://gitlab.com/me/hangar' })

    expect(items.map(item => item.key)).toEqual(['vscode', 'warp-tab', 'warp-window', 'run', 'remote', 'details', 'toggle-pin', 'toggle-archive', 'edit', 'remove'])
    expect(items.find(item => item.key === 'remote')?.label).toBe('Open on GitLab')
    expect(items.find(item => item.key === 'remote')?.icon).toBe(remoteIconOf('gitlab'))
  })
})
