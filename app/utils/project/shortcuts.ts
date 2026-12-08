import { Link, PanelsTopLeft, Play } from 'lucide-vue-next'
import type { Component } from 'vue'
import type { RemoteProvider, RemoteRepository } from '../../../shared/types/insight'
import type { ProjectLink } from '../../../shared/types/links'
import { SHORTCUTS, type Shortcut, type ShortcutPlace } from '../../../shared/types/settings'
import type { LaunchShortcut } from '../../types/project/shortcuts'
import { VscodeIcon, WarpIcon, WarpWindowIcon } from './brand-icons'

type FixedShortcut = Exclude<Shortcut, 'remote'>

export const LAUNCH_SHORTCUTS = SHORTCUTS.filter((shortcut): shortcut is LaunchShortcut => shortcut !== 'links')

export const SHORTCUT_META: Record<FixedShortcut, { label: string, title: string, icon: Component }> = {
  'vscode': { label: 'VS Code', title: 'Open in VS Code', icon: VscodeIcon },
  'warp-tab': { label: 'Warp tab', title: 'Open in Warp tab', icon: WarpIcon },
  'warp-window': { label: 'Warp window', title: 'Open in Warp window', icon: WarpWindowIcon },
  'run': { label: 'Run', title: 'Run in Warp', icon: Play },
  'links': { label: 'Project links', title: 'Open a project link', icon: Link },
  'details': { label: 'Details page', title: 'View details', icon: PanelsTopLeft },
}

export const PROVIDER_NAMES: Record<RemoteProvider, string> = {
  github: 'GitHub',
  gitlab: 'GitLab',
  bitbucket: 'Bitbucket',
  other: 'remote repository',
}

export const SHORTCUT_LABELS: Record<Shortcut, string> = {
  ...Object.fromEntries(Object.entries(SHORTCUT_META).map(([key, meta]) => [key, meta.label])) as Record<FixedShortcut, string>,
  remote: 'Remote repository',
}

export const PLACE_LABELS: Record<ShortcutPlace, { label: string, hint: string }> = {
  cards: { label: 'Cards', hint: 'Buttons on each project card' },
  table: { label: 'Table', hint: 'Icons at the end of each row' },
  sidebar: { label: 'Sidebar', hint: 'Icons on hover in Pinned and Recent' },
}

export function isShortcut(value: string): value is Shortcut {
  return SHORTCUTS.some(shortcut => shortcut === value)
}

export function visibleShortcuts(shortcuts: Shortcut[], links: ProjectLink[], remote: RemoteRepository | null): Shortcut[] {
  return shortcuts.filter((shortcut) => {
    if (shortcut === 'remote') {
      return remote !== null
    }
    return shortcut !== 'links' || links.length > 0
  })
}

export function remoteTitle(remote: RemoteRepository): string {
  return remote.provider === 'other' ? 'Open remote repository' : `Open on ${PROVIDER_NAMES[remote.provider]}`
}

export function shortcutTitle(shortcut: LaunchShortcut, remote: RemoteRepository | null): string {
  if (shortcut === 'remote') {
    return remote ? remoteTitle(remote) : 'Open remote repository'
  }
  return SHORTCUT_META[shortcut].title
}

export function shortcutAriaLabel(shortcut: LaunchShortcut, name: string, remote: RemoteRepository | null): string {
  const labels: Record<LaunchShortcut, string> = {
    'vscode': `Open ${name} in VS Code`,
    'warp-tab': `Open ${name} in Warp`,
    'warp-window': `Open ${name} in a Warp window`,
    'run': `Run ${name} in Warp`,
    'remote': remote && remote.provider !== 'other' ? `Open ${name} on ${PROVIDER_NAMES[remote.provider]}` : `Open the remote repository of ${name}`,
    'details': `View the details of ${name}`,
  }
  return labels[shortcut]
}

export function linkAriaLabel(link: ProjectLink, name: string): string {
  return `Open ${link.label} for ${name}`
}

export function toggleShortcut(list: Shortcut[], shortcut: Shortcut, enabled: boolean): Shortcut[] {
  return SHORTCUTS.filter(item => (item === shortcut ? enabled : list.includes(item)))
}
