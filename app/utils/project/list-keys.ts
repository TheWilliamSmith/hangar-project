import type { KeyBindingGroup, KeyPress, ListCommand, NavigationCommand, PageCommand } from '../../types/project/list-keys'

export const LIST_KEY_GROUPS: KeyBindingGroup[] = [
  {
    title: 'Navigate',
    bindings: [
      { keys: ['j', 'ArrowDown'], command: 'next', label: 'Next project' },
      { keys: ['k', 'ArrowUp'], command: 'previous', label: 'Previous project' },
      { keys: ['Home'], command: 'first', label: 'First project' },
      { keys: ['End'], command: 'last', label: 'Last project' },
      { keys: ['l', 'ArrowRight'], command: 'expand', label: 'Expand the group' },
      { keys: ['h', 'ArrowLeft'], command: 'collapse', label: 'Collapse the group or go to its parent' },
      { keys: ['Escape'], command: 'deselect', label: 'Clear the selection' },
    ],
  },
  {
    title: 'Open',
    bindings: [
      { keys: ['Enter', 'o'], command: 'vscode', label: 'Open in VS Code' },
      { keys: ['t'], command: 'warp-tab', label: 'Open in a Warp tab' },
      { keys: ['w'], command: 'warp-window', label: 'Open in a Warp window' },
      { keys: ['r'], command: 'run', label: 'Run in Warp' },
      { keys: ['d'], command: 'details', label: 'Open the details page' },
    ],
  },
  {
    title: 'Manage',
    bindings: [
      { keys: ['p'], command: 'toggle-pin', label: 'Pin or unpin' },
      { keys: ['a'], command: 'toggle-archive', label: 'Archive or unarchive' },
      { keys: ['e'], command: 'edit', label: 'Edit' },
      { keys: ['Backspace', 'Delete'], command: 'remove', label: 'Delete from Hangar' },
    ],
  },
  {
    title: 'Page',
    bindings: [
      { keys: ['/'], command: 'focus-search', label: 'Search the list' },
      { keys: ['n'], command: 'new', label: 'New project' },
      { keys: ['v'], command: 'toggle-view', label: 'Switch between table and cards' },
      { keys: ['?'], command: 'help', label: 'Show the keyboard shortcuts' },
    ],
  },
]

const KEY_LABELS: Record<string, string> = {
  ArrowDown: '↓',
  ArrowUp: '↑',
  ArrowLeft: '←',
  ArrowRight: '→',
  Enter: '↵',
  Escape: 'esc',
  Backspace: '⌫',
  Delete: 'del',
  Home: 'home',
  End: 'end',
}

const NAVIGATION_COMMANDS: NavigationCommand[] = ['next', 'previous', 'first', 'last', 'expand', 'collapse', 'deselect']

const PAGE_COMMANDS: PageCommand[] = ['focus-search', 'new', 'toggle-view', 'help']

const COMMANDS = new Map(LIST_KEY_GROUPS.flatMap(group => group.bindings.flatMap(binding => binding.keys.map(key => [key, binding.command] as const))))

const EDITABLE = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]'

const INTERACTIVE = `a[href], button, summary, [role="button"], [role="menuitem"], [role="option"], ${EDITABLE}`

const ACTIVATION_KEYS = new Set(['Enter', ' '])

function closest(target: EventTarget | null, selector: string): boolean {
  return typeof Element !== 'undefined' && target instanceof Element && target.closest(selector) !== null
}

export function keyLabel(key: string): string {
  return KEY_LABELS[key] ?? key
}

export function listCommand(press: KeyPress): ListCommand | null {
  if (press.metaKey || press.ctrlKey || press.altKey || closest(press.target, EDITABLE)) {
    return null
  }
  if (ACTIVATION_KEYS.has(press.key) && closest(press.target, INTERACTIVE)) {
    return null
  }
  return COMMANDS.get(press.key) ?? null
}

export function isNavigationCommand(command: ListCommand): command is NavigationCommand {
  return (NAVIGATION_COMMANDS as string[]).includes(command)
}

export function isPageCommand(command: ListCommand): command is PageCommand {
  return (PAGE_COMMANDS as string[]).includes(command)
}

export function steppedId(ids: string[], current: string | null, step: number): string | null {
  if (!ids.length) {
    return null
  }
  const index = current === null ? -1 : ids.indexOf(current)
  if (index === -1) {
    return step > 0 ? ids[0] ?? null : ids.at(-1) ?? null
  }
  return ids[Math.min(Math.max(index + step, 0), ids.length - 1)] ?? null
}
