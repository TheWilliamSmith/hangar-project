import { describe, expect, it } from 'vitest'
import type { KeyPress } from '../../../../app/types/project/list-keys'
import { isNavigationCommand, isPageCommand, keyLabel, LIST_KEY_GROUPS, listCommand, steppedId } from '../../../../app/utils/project/list-keys'

function press(key: string, overrides: Partial<KeyPress> = {}): KeyPress {
  return { key, metaKey: false, ctrlKey: false, altKey: false, target: null, ...overrides }
}

describe('list keys', () => {
  it('maps each key to its command', () => {
    expect(listCommand(press('j'))).toBe('next')
    expect(listCommand(press('ArrowUp'))).toBe('previous')
    expect(listCommand(press('Enter'))).toBe('vscode')
    expect(listCommand(press('a'))).toBe('toggle-archive')
    expect(listCommand(press('?'))).toBe('help')
    expect(listCommand(press('q'))).toBeNull()
  })

  it('binds every key once', () => {
    const keys = LIST_KEY_GROUPS.flatMap(group => group.bindings.flatMap(binding => binding.keys))

    expect(new Set(keys).size).toBe(keys.length)
  })

  it('leaves shortcuts with modifiers to the browser and the command palette', () => {
    expect(listCommand(press('k', { metaKey: true }))).toBeNull()
    expect(listCommand(press('j', { ctrlKey: true }))).toBeNull()
    expect(listCommand(press('j', { altKey: true }))).toBeNull()
  })

  it('sorts commands by kind', () => {
    expect(isNavigationCommand('next')).toBe(true)
    expect(isNavigationCommand('edit')).toBe(false)
    expect(isPageCommand('help')).toBe(true)
    expect(isPageCommand('vscode')).toBe(false)
  })

  it('moves the selection without wrapping', () => {
    const ids = ['a', 'b', 'c']

    expect(steppedId(ids, null, 1)).toBe('a')
    expect(steppedId(ids, null, -1)).toBe('c')
    expect(steppedId(ids, 'a', 1)).toBe('b')
    expect(steppedId(ids, 'c', 1)).toBe('c')
    expect(steppedId(ids, 'a', -1)).toBe('a')
    expect(steppedId(ids, 'gone', 1)).toBe('a')
    expect(steppedId([], null, 1)).toBeNull()
  })

  it('labels special keys with symbols', () => {
    expect(keyLabel('ArrowDown')).toBe('↓')
    expect(keyLabel('Enter')).toBe('↵')
    expect(keyLabel('j')).toBe('j')
  })
})
