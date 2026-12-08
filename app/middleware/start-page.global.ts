import { useWorkspacePreferences } from '../composables/settings/useWorkspacePreferences'
import { startRedirect } from '../utils/settings/workspace'

export default defineNuxtRouteMiddleware((to) => {
  const initial = import.meta.server || useNuxtApp().isHydrating === true
  const { startPage } = useWorkspacePreferences()
  const target = startRedirect(to.path, startPage.value, initial)
  if (target) {
    return navigateTo(target, { replace: true })
  }
})
