const HOME = /^\/(?:Users|home)\/[^/]+(?=\/|$)/

export function homeOf(path: string): string | null {
  return HOME.exec(path)?.[0] ?? null
}

export function isHomeRelative(path: string): boolean {
  return path === '~' || path.startsWith('~/')
}

export function expandHome(path: string, home: string | null): string | null {
  if (!isHomeRelative(path)) {
    return path
  }
  return home ? home + path.slice(1) : null
}
