export const THEMES = ['system', 'light', 'dark'] as const

export type Theme = (typeof THEMES)[number]

export type ResolvedTheme = Exclude<Theme, 'system'>

export const THEME_COLORS: Record<ResolvedTheme, string> = {
  light: '#efeff0',
  dark: '#0c0c0e',
}

export type ThemeColorMeta = {
  name: 'theme-color'
  content: string
  media?: string
}

export function isTheme(value: unknown): value is Theme {
  return THEMES.some(theme => theme === value)
}

export function themeColorMeta(theme: Theme): ThemeColorMeta[] {
  if (theme !== 'system') {
    return [{ name: 'theme-color', content: THEME_COLORS[theme] }]
  }
  return (['light', 'dark'] as const).map(scheme => ({
    name: 'theme-color',
    content: THEME_COLORS[scheme],
    media: `(prefers-color-scheme: ${scheme})`,
  }))
}
