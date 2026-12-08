import { basename } from 'node:path'
import type { OpenTarget } from '../../../shared/types/launch'
import type { Settings } from '../../../shared/types/settings'

function encodePath(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/')
}

const VSCODE_NEW_WINDOW = '?windowId=_blank'

const builders: Record<OpenTarget, (path: string, settings: Settings) => string> = {
  'vscode': (path, settings) => `vscode://file${encodePath(path)}${settings.vscodeWindow === 'new' ? VSCODE_NEW_WINDOW : ''}`,
  'warp-tab': path => `warp://action/new_tab?path=${encodeURIComponent(path)}`,
  'warp-window': path => `warp://action/new_window?path=${encodeURIComponent(path)}`,
}

export function buildDeepLink(target: OpenTarget, path: string, settings: Settings): string {
  if (!path.startsWith('/')) {
    throw new Error('Deep links require an absolute path')
  }
  return builders[target](path, settings)
}

export function devContainerLink(folder: string): string {
  if (!folder.startsWith('/')) {
    throw new Error('Deep links require an absolute path')
  }
  const authority = `dev-container+${Buffer.from(folder, 'utf8').toString('hex')}`
  return `vscode://vscode-remote/${authority}/workspaces/${encodeURIComponent(basename(folder))}`
}
