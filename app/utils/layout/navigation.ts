import { Activity, ChartColumnBig, FolderSearch, GitCommitHorizontal, LayoutGrid, Settings } from 'lucide-vue-next'
import type { NavItem } from '../../types/layout/navigation'
import type { SidebarPage } from '../settings/sidebar'

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Projects', icon: LayoutGrid, exact: true, counted: true },
  { to: '/changes', label: 'Changes', icon: GitCommitHorizontal, page: 'changes' },
  { to: '/running', label: 'Running', icon: Activity, page: 'running' },
  { to: '/stats', label: 'Stats', icon: ChartColumnBig, page: 'stats' },
  { to: '/import', label: 'Import', icon: FolderSearch, page: 'import' },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function visibleNavItems(pages: SidebarPage[]): NavItem[] {
  return NAV_ITEMS.filter(item => !item.page || pages.includes(item.page))
}
