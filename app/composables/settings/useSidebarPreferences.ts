import { PINNED_VISIBILITIES, RECENT_SIZES, SIDEBAR_PAGES } from '../../utils/settings/sidebar'
import { useCookieChoice } from '../ui/useCookieChoice'
import { useCookieList } from '../ui/useCookieList'

export function useSidebarPreferences() {
  const recent = useCookieChoice('hangar-sidebar-recent', RECENT_SIZES, 'five')
  const pinned = useCookieChoice('hangar-sidebar-pinned', PINNED_VISIBILITIES, 'shown')
  const pages = useCookieList('hangar-sidebar-pages', SIDEBAR_PAGES, SIDEBAR_PAGES)
  return { recent, pinned, pages }
}
