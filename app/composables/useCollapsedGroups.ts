export function useCollapsedGroups() {
  const cookie = useCookie<string[]>('hangar-collapsed', { default: () => [], sameSite: 'lax' })

  const collapsed = computed(() => new Set(cookie.value))

  function toggle(id: string): void {
    cookie.value = collapsed.value.has(id) ? cookie.value.filter(item => item !== id) : [...cookie.value, id]
  }

  return { collapsed, toggle }
}
