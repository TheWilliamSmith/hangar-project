import { Code2, Palette } from 'lucide-vue-next'
import type { Component } from 'vue'

export interface SettingsTab {
  to: string
  label: string
  icon: Component
}

export const SETTINGS_TABS: SettingsTab[] = [
  { to: '/settings/appearance', label: 'Appearance', icon: Palette },
  { to: '/settings/editor', label: 'Editor', icon: Code2 },
]
