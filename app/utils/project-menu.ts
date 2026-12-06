import { Pencil, Pin, PinOff, Trash2 } from 'lucide-vue-next'
import type { Project } from '../../shared/types/project'
import type { ActionMenuItem } from '../types/action-menu'

export type ProjectAction = 'toggle-pin' | 'edit' | 'remove'

const ACTIONS: ProjectAction[] = ['toggle-pin', 'edit', 'remove']

export function projectMenuItems(project: Project): ActionMenuItem[] {
  return [
    project.pinned
      ? { key: 'toggle-pin', label: 'Unpin', icon: PinOff }
      : { key: 'toggle-pin', label: 'Pin', icon: Pin },
    { key: 'edit', label: 'Edit', icon: Pencil },
    { key: 'remove', label: 'Delete', icon: Trash2, danger: true },
  ]
}

export function isProjectAction(key: string): key is ProjectAction {
  return (ACTIONS as string[]).includes(key)
}
