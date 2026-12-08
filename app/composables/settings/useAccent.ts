import { computed } from 'vue'
import { DEFAULT_ACCENT, isAccent, type Accent } from '../../utils/settings/accent'
import { COOKIE_MAX_AGE_SECONDS } from '../ui/useCookieChoice'

export function useAccent() {
  const cookie = useCookie<string>('hangar-accent', { default: () => DEFAULT_ACCENT, sameSite: 'lax', maxAge: COOKIE_MAX_AGE_SECONDS })

  return computed<Accent>({
    get: () => {
      const value = cookie.value?.toLowerCase()
      return isAccent(value) ? value : DEFAULT_ACCENT
    },
    set: (value) => {
      cookie.value = value
    },
  })
}
