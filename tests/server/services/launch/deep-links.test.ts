import { describe, expect, it } from 'vitest'
import { buildDeepLink, devContainerLink } from '../../../../server/services/launch/deep-links'
import type { Settings } from '../../../../shared/types/settings'

const current: Settings = { vscodeWindow: 'current' }
const fresh: Settings = { vscodeWindow: 'new' }

describe('buildDeepLink', () => {
  it.each([
    ['vscode', '/Users/dev/hangar', 'vscode://file/Users/dev/hangar'],
    ['warp-tab', '/Users/dev/hangar', 'warp://action/new_tab?path=%2FUsers%2Fdev%2Fhangar'],
    ['warp-window', '/Users/dev/hangar', 'warp://action/new_window?path=%2FUsers%2Fdev%2Fhangar'],
  ] as const)('builds the %s link', (target, path, expected) => {
    expect(buildDeepLink(target, path, current)).toBe(expected)
  })

  it('asks VS Code for a new window when configured', () => {
    expect(buildDeepLink('vscode', '/Users/dev/hangar', fresh)).toBe('vscode://file/Users/dev/hangar?windowId=_blank')
  })

  it('keeps Warp links independent of the VS Code window setting', () => {
    expect(buildDeepLink('warp-tab', '/Users/dev/hangar', fresh)).toBe('warp://action/new_tab?path=%2FUsers%2Fdev%2Fhangar')
  })

  it('encodes every unsafe character of a VS Code path segment', () => {
    expect(buildDeepLink('vscode', '/Users/dev/my app/#1?x=a&b', fresh)).toBe('vscode://file/Users/dev/my%20app/%231%3Fx%3Da%26b?windowId=_blank')
  })

  it('encodes the whole path in a Warp query parameter', () => {
    expect(buildDeepLink('warp-tab', '/Users/dev/a&path=/etc', current)).toBe('warp://action/new_tab?path=%2FUsers%2Fdev%2Fa%26path%3D%2Fetc')
  })

  it('encodes non-ASCII characters', () => {
    expect(buildDeepLink('vscode', '/Users/dev/café', current)).toBe('vscode://file/Users/dev/caf%C3%A9')
  })

  it('rejects a relative path', () => {
    expect(() => buildDeepLink('vscode', 'dev/hangar', current)).toThrow('Deep links require an absolute path')
  })
})

describe('devContainerLink', () => {
  it('reopens a folder in its dev container with a hex encoded authority', () => {
    expect(devContainerLink('/Users/me/my app')).toBe(
      `vscode://vscode-remote/dev-container+${Buffer.from('/Users/me/my app').toString('hex')}/workspaces/my%20app`,
    )
  })

  it('requires an absolute path', () => {
    expect(() => devContainerLink('relative')).toThrow('absolute path')
  })
})
