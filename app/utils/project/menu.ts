import { Archive, ArchiveRestore, Pencil, Pin, PinOff, Trash2 } from 'lucide-vue-next'
import type { RemoteRepository } from '../../../shared/types/insight'
import { OPEN_TARGETS } from '../../../shared/types/launch'
import type { ProjectLink } from '../../../shared/types/links'
import type { Project } from '../../../shared/types/project'
import type { ProjectAction } from '../../types/project/menu'
import type { ActionMenuItem } from '../../types/ui/action-menu'
import { remoteIconOf } from './brand-icons'
import { linkIconComponent } from './details/link-icons'
import { isArchived } from './projects'
import { LAUNCH_SHORTCUTS, remoteTitle, SHORTCUT_META } from './shortcuts'

const ACTIONS: ProjectAction[] = [...LAUNCH_SHORTCUTS, 'toggle-pin', 'toggle-archive', 'edit', 'remove']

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
    isArchived(project)
      ? { key: 'toggle-archive', label: 'Unarchive', icon: ArchiveRestore }
      : { key: 'toggle-archive', label: 'Archive', icon: Archive },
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
