import type { Component } from 'vue'
import type { SidebarPage } from '../../utils/settings/sidebar'

export interface NavItem {
  to: string
  label: string
  icon: Component
  exact?: boolean
  counted?: boolean
  page?: SidebarPage
}
