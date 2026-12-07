import { Pencil, Pin, PinOff, Trash2 } from 'lucide-vue-next'
import type { RemoteRepository } from '../../shared/types/insight'
import type { ProjectLink } from '../../shared/types/links'
import { OPEN_TARGETS } from '../../shared/types/launch'
import type { Project } from '../../shared/types/project'
import type { ActionMenuItem } from '../types/action-menu'
import { remoteIconOf } from './brand-icons'
import { linkIconComponent } from './link-icons'
import { LAUNCH_SHORTCUTS, remoteTitle, SHORTCUT_META, type LaunchShortcut } from './shortcuts'

export type ProjectAction = LaunchShortcut | 'toggle-pin' | 'edit' | 'remove'

const ACTIONS: ProjectAction[] = [...LAUNCH_SHORTCUTS, 'toggle-pin', 'edit', 'remove']

const LINK_KEY_PREFIX = 'link:'

export function projectMenuItems(project: Project, remote: RemoteRepository | null = null): ActionMenuItem[] {
  return [
    ...[...OPEN_TARGETS, 'run' as const].map(target => ({ key: target, label: SHORTCUT_META[target].title, icon: SHORTCUT_META[target].icon })),
    ...(remote ? [{ key: 'remote', label: remoteTitle(remote), icon: remoteIconOf(remote.provider) }] : []),
    ...project.links.map((link, index) => ({ key: `${LINK_KEY_PREFIX}${index}`, label: link.label, icon: linkIconComponent(link.icon) })),
    { key: 'details', label: SHORTCUT_META.details.title, icon: SHORTCUT_META.details.icon },
    project.pinned
      ? { key: 'toggle-pin', label: 'Unpin', icon: PinOff, divider: true }
      : { key: 'toggle-pin', label: 'Pin', icon: Pin, divider: true },
    { key: 'edit', label: 'Edit', icon: Pencil },
    { key: 'remove', label: 'Delete', icon: Trash2, danger: true },
  ]
}

export function linkOfMenuKey(project: Project, key: string): ProjectLink | null {
  if (!key.startsWith(LINK_KEY_PREFIX)) {
    return null
  }
  return project.links[Number(key.slice(LINK_KEY_PREFIX.length))] ?? null
}

export function isProjectAction(key: string): key is ProjectAction {
  return (ACTIONS as string[]).includes(key)
}
