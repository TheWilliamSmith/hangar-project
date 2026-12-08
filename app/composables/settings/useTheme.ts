import { computed } from 'vue'
import { isTheme, type Theme } from '../../utils/settings/theme'

export function useTheme() {
  const cookie = useCookie<string>('hangar-theme', { default: () => 'system', sameSite: 'lax', maxAge: 60 * 60 * 24 * 365 })

  return computed<Theme>({
    get: () => (isTheme(cookie.value) ? cookie.value : 'system'),
    set: (value) => {
      cookie.value = value
    },
  })
}
