import { describe, expect, it } from 'vitest'
import { THEME_COLORS, themeColorMeta } from '../../../../app/utils/settings/theme'

describe('theme utils', () => {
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
