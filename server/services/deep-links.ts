import type { OpenTarget } from '../../shared/types/launch'

function encodePath(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/')
}

const builders: Record<OpenTarget, (path: string) => string> = {
  'vscode': path => `vscode://file${encodePath(path)}`,
  'warp-tab': path => `warp://action/new_tab?path=${encodeURIComponent(path)}`,
  'warp-window': path => `warp://action/new_window?path=${encodeURIComponent(path)}`,
}

export function buildDeepLink(target: OpenTarget, path: string): string {
  if (!path.startsWith('/')) {
    throw new Error('Deep links require an absolute path')
  }
  return builders[target](path)
}
