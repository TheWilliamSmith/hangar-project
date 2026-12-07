import { Pencil, Pin, PinOff, Trash2 } from 'lucide-vue-next'
import type { RemoteRepository } from '../../shared/types/insight'
import { OPEN_TARGETS, type OpenTarget } from '../../shared/types/launch'
import type { Project } from '../../shared/types/project'
import type { ActionMenuItem } from '../types/action-menu'
import { remoteIconOf } from './brand-icons'
import { LOCAL_SHORTCUT_META, remoteTitle } from './shortcuts'

export type ProjectAction = OpenTarget | 'remote' | 'details' | 'toggle-pin' | 'edit' | 'remove'

const ACTIONS: ProjectAction[] = [...OPEN_TARGETS, 'remote', 'details', 'toggle-pin', 'edit', 'remove']

export function projectMenuItems(project: Project, remote: RemoteRepository | null = null): ActionMenuItem[] {
  return [
    ...OPEN_TARGETS.map(target => ({ key: target, label: LOCAL_SHORTCUT_META[target].title, icon: LOCAL_SHORTCUT_META[target].icon })),
    ...(remote ? [{ key: 'remote', label: remoteTitle(remote), icon: remoteIconOf(remote.provider) }] : []),
    { key: 'details', label: LOCAL_SHORTCUT_META.details.title, icon: LOCAL_SHORTCUT_META.details.icon },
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
