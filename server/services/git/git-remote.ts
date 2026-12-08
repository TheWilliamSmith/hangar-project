import type { RemoteProvider, RemoteRepository } from '../../../shared/types/insight'

const SECTION = /^\[\s*remote\s+"([^"]+)"\s*\]$/
const URL_ENTRY = /^url\s*=\s*(.+)$/i
const URL_SCHEME = /^(?:https?|ssh|git):\/\//i
const SCP_LIKE = /^(?:[\w.-]+@)?([a-z0-9.-]+):(?!\/\/)(.+)$/i
const HOSTNAME = /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/i
const PORT = /^\d{1,5}$/
const SEGMENT = /^[\w.~-]+$/
const PREFERRED_REMOTE = 'origin'

interface Location {
  host: string
  path: string
}

export function remoteUrlFromConfig(config: string): string | null {
  const urls = new Map<string, string>()
  let remote: string | null = null
  for (const raw of config.split(/\r?\n/)) {
    const line = raw.trim()
    if (line.startsWith('[')) {
      remote = SECTION.exec(line)?.[1] ?? null
      continue
    }
    const url = URL_ENTRY.exec(line)?.[1]
    if (remote && url && !urls.has(remote)) {
      urls.set(remote, url.trim())
    }
  }
  return urls.get(PREFERRED_REMOTE) ?? urls.values().next().value ?? null
}

function locate(remote: string): Location | null {
  if (URL_SCHEME.test(remote)) {
    try {
      const url = new URL(remote)
      const port = url.protocol.startsWith('http') && url.port ? `:${url.port}` : ''
      return { host: `${url.hostname}${port}`, path: url.pathname }
    }
    catch {
      return null
    }
  }
  const scp = SCP_LIKE.exec(remote)
  return scp?.[1] && scp[2] ? { host: scp[1], path: scp[2] } : null
}

function isSafeSegment(segment: string): boolean {
  return SEGMENT.test(segment) && segment !== '.' && segment !== '..'
}

function providerOf(hostname: string): RemoteProvider {
  const name = hostname.toLowerCase()
  if (name.includes('github')) {
    return 'github'
  }
  if (name.includes('gitlab')) {
    return 'gitlab'
  }
  return name.includes('bitbucket') ? 'bitbucket' : 'other'
}

export function toRemoteRepository(remote: string): RemoteRepository | null {
  const location = locate(remote)
  if (!location) {
    return null
  }
  const [hostname = '', port] = location.host.split(':')
  if (!HOSTNAME.test(hostname) || (port !== undefined && !PORT.test(port))) {
    return null
  }
  const segments = location.path.replace(/\.git\/?$/, '').split('/').filter(Boolean)
  if (segments.length < 2 || !segments.every(isSafeSegment)) {
    return null
  }
  return { provider: providerOf(hostname), url: `https://${location.host.toLowerCase()}/${segments.join('/')}` }
}
