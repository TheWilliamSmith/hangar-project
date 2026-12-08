import { describe, expect, it } from 'vitest'
import { LAUNCH_SHORTCUTS, isShortcut, linkAriaLabel, remoteTitle, shortcutAriaLabel, shortcutTitle, toggleShortcut, visibleShortcuts } from '../../../../app/utils/project/shortcuts'

const github = { provider: 'github' as const, url: 'https://github.com/me/hangar' }
const other = { provider: 'other' as const, url: 'https://git.example.com/me/hangar' }

describe('shortcut utils', () => {
  it('recognizes shortcuts', () => {
    expect(isShortcut('remote')).toBe(true)
    expect(isShortcut('edit')).toBe(false)
  })

  it('drops the remote shortcut for projects without a remote', () => {
    expect(visibleShortcuts(['vscode', 'remote'], [], null)).toEqual(['vscode'])
    expect(visibleShortcuts(['vscode', 'remote'], [], github)).toEqual(['vscode', 'remote'])
  })

  it('shows the links shortcut only for projects with links', () => {
    const links = [{ label: 'Staging', url: 'https://staging.example.com/', icon: 'flask' as const }]

    expect(visibleShortcuts(['vscode', 'links', 'details'], [], null)).toEqual(['vscode', 'details'])
    expect(visibleShortcuts(['vscode', 'links', 'details'], links, null)).toEqual(['vscode', 'links', 'details'])
    expect(linkAriaLabel(links[0]!, 'hangar')).toBe('Open Staging for hangar')
  })

  it('launches every shortcut except links, which open directly', () => {
    expect(isShortcut('links')).toBe(true)
    expect(LAUNCH_SHORTCUTS).toEqual(['vscode', 'warp-tab', 'warp-window', 'run', 'remote', 'details'])
  })

  it('names the remote after its provider', () => {
    expect(remoteTitle(github)).toBe('Open on GitHub')
    expect(remoteTitle(other)).toBe('Open remote repository')
    expect(shortcutTitle('warp-window', null)).toBe('Open in Warp window')
    expect(shortcutAriaLabel('remote', 'hangar', other)).toBe('Open the remote repository of hangar')
    expect(shortcutTitle('details', null)).toBe('View details')
    expect(shortcutAriaLabel('details', 'hangar', null)).toBe('View the details of hangar')
  })

  it('toggles a shortcut while keeping the canonical order', () => {
    expect(toggleShortcut(['remote', 'vscode'], 'warp-tab', true)).toEqual(['vscode', 'warp-tab', 'remote'])
    expect(toggleShortcut(['vscode', 'warp-tab'], 'vscode', false)).toEqual(['warp-tab'])
    expect(toggleShortcut(['vscode'], 'details', true)).toEqual(['vscode', 'details'])
    expect(toggleShortcut(['vscode', 'details'], 'links', true)).toEqual(['vscode', 'links', 'details'])
  })
})
