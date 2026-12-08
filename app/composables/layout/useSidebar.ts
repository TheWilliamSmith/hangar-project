import { computed } from 'vue'

export function useSidebar() {
  const cookie = useCookie<boolean>('hangar-sidebar-compact', { default: () => false, sameSite: 'lax', maxAge: 60 * 60 * 24 * 365 })

  const compact = computed(() => cookie.value === true)

  function toggle(): void {
    cookie.value = !compact.value
  }

  return { compact, toggle }
}
