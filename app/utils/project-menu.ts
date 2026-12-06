import { AppWindow, Code2, Pencil, Pin, PinOff, SquareTerminal, Trash2 } from 'lucide-vue-next'
import { OPEN_TARGETS, type OpenTarget } from '../../shared/types/launch'
import type { Project } from '../../shared/types/project'
import type { ActionMenuItem } from '../types/action-menu'

export type ProjectAction = OpenTarget | 'toggle-pin' | 'edit' | 'remove'

const ACTIONS: ProjectAction[] = [...OPEN_TARGETS, 'toggle-pin', 'edit', 'remove']

export function projectMenuItems(project: Project): ActionMenuItem[] {
  return [
    { key: 'vscode', label: 'Open in VS Code', icon: Code2 },
    { key: 'warp-tab', label: 'Open in Warp tab', icon: SquareTerminal },
    { key: 'warp-window', label: 'Open in Warp window', icon: AppWindow },
    project.pinned
      ? { key: 'toggle-pin', label: 'Unpin', icon: PinOff, divider: true }
      : { key: 'toggle-pin', label: 'Pin', icon: Pin, divider: true },
    { key: 'edit', label: 'Edit', icon: Pencil },
    { key: 'remove', label: 'Delete', icon: Trash2, danger: true },
  ]
}

export function isProjectAction(key: string): key is ProjectAction {
  return (ACTIONS as string[]).includes(key)
}

export function isOpenTarget(action: ProjectAction): action is OpenTarget {
  return (OPEN_TARGETS as readonly string[]).includes(action)
}
