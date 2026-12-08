import { describe, expect, it } from 'vitest'
import { isTheme, THEME_COLORS, themeColorMeta } from '../../../../app/utils/settings/theme'

describe('theme utils', () => {
  it.each([
    ['system', true],
    ['light', true],
    ['dark', true],
    ['sepia', false],
    [undefined, false],
  ])('recognizes %s as a theme: %s', (value, expected) => {
    expect(isTheme(value)).toBe(expected)
  })

  it('uses a single theme color for a forced theme', () => {
    expect(themeColorMeta('dark')).toEqual([{ name: 'theme-color', content: THEME_COLORS.dark }])
  })

  it('follows the system color scheme in auto mode', () => {
    expect(themeColorMeta('system')).toEqual([
      { name: 'theme-color', content: THEME_COLORS.light, media: '(prefers-color-scheme: light)' },
      { name: 'theme-color', content: THEME_COLORS.dark, media: '(prefers-color-scheme: dark)' },
    ])
  })
})
