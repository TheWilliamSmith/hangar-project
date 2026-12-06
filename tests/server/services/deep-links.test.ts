import { describe, expect, it } from 'vitest'
import { buildDeepLink } from '../../../server/services/deep-links'

describe('buildDeepLink', () => {
  it.each([
    ['vscode', '/Users/dev/hangar', 'vscode://file/Users/dev/hangar'],
    ['warp-tab', '/Users/dev/hangar', 'warp://action/new_tab?path=%2FUsers%2Fdev%2Fhangar'],
    ['warp-window', '/Users/dev/hangar', 'warp://action/new_window?path=%2FUsers%2Fdev%2Fhangar'],
  ] as const)('builds the %s link', (target, path, expected) => {
    expect(buildDeepLink(target, path)).toBe(expected)
  })

  it('encodes every unsafe character of a VS Code path segment', () => {
    expect(buildDeepLink('vscode', '/Users/dev/my app/#1?x=a&b')).toBe('vscode://file/Users/dev/my%20app/%231%3Fx%3Da%26b')
  })

  it('encodes the whole path in a Warp query parameter', () => {
    expect(buildDeepLink('warp-tab', '/Users/dev/a&path=/etc')).toBe('warp://action/new_tab?path=%2FUsers%2Fdev%2Fa%26path%3D%2Fetc')
  })

  it('encodes non-ASCII characters', () => {
    expect(buildDeepLink('vscode', '/Users/dev/café')).toBe('vscode://file/Users/dev/caf%C3%A9')
  })

  it('rejects a relative path', () => {
    expect(() => buildDeepLink('vscode', 'dev/hangar')).toThrow('Deep links require an absolute path')
  })
})
