import { AppWindow, Code2, DatabaseBackup, LayoutGrid, MousePointerClick, Palette, PanelLeft } from 'lucide-vue-next'
import type { SettingsTab } from '../../types/settings/tabs'

export const SETTINGS_TABS: SettingsTab[] = [
  { to: '/settings/appearance', label: 'Appearance', icon: Palette },
  { to: '/settings/sidebar', label: 'Sidebar', icon: PanelLeft },
  { to: '/settings/projects', label: 'Projects', icon: LayoutGrid },
  { to: '/settings/workspace', label: 'Workspace', icon: AppWindow },
  { to: '/settings/editor', label: 'Editor', icon: Code2 },
  { to: '/settings/shortcuts', label: 'Shortcuts', icon: MousePointerClick },
  { to: '/settings/backup', label: 'Backup', icon: DatabaseBackup },
]
