import { Code2, DatabaseBackup, MousePointerClick, Palette } from 'lucide-vue-next'
import type { SettingsTab } from '../../types/settings/tabs'

export const SETTINGS_TABS: SettingsTab[] = [
  { to: '/settings/appearance', label: 'Appearance', icon: Palette },
  { to: '/settings/editor', label: 'Editor', icon: Code2 },
  { to: '/settings/shortcuts', label: 'Shortcuts', icon: MousePointerClick },
  { to: '/settings/backup', label: 'Backup', icon: DatabaseBackup },
]
