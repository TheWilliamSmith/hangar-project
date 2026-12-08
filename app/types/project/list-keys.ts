import type { ProjectNode } from '../../../shared/types/project'
import type { ProjectAction } from './menu'

export type NavigationCommand = 'next' | 'previous' | 'first' | 'last' | 'expand' | 'collapse' | 'deselect'

export type PageCommand = 'focus-search' | 'new' | 'toggle-view' | 'help'

export type ListCommand = NavigationCommand | PageCommand | ProjectAction

export interface KeyBinding {
  keys: string[]
  command: ListCommand
  label: string
}

export interface KeyBindingGroup {
  title: string
  bindings: KeyBinding[]
}

export interface KeyPress {
  key: string
  metaKey: boolean
  ctrlKey: boolean
  altKey: boolean
  target: EventTarget | null
}

export interface ListKeyHandlers {
  action: (action: ProjectAction, project: ProjectNode) => void
  page: (command: PageCommand) => void
  toggleGroup: (id: string) => void
  isCollapsed: (id: string) => boolean
}
