import { computed } from 'vue'
import { COOKIE_MAX_AGE_SECONDS } from '../ui/useCookieChoice'

export function useSidebar() {
  const cookie = useCookie<boolean>('hangar-sidebar-compact', { default: () => false, sameSite: 'lax', maxAge: COOKIE_MAX_AGE_SECONDS })

  const compact = computed(() => cookie.value === true)

  function toggle(): void {
    cookie.value = !compact.value
  }

  return { compact, toggle }
}
