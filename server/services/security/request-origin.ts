const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])
const API_PREFIX = '/api/'
const ALLOWED_FETCH_SITES = new Set(['same-origin', 'none'])

type Headers = Record<string, string | undefined>

function originHost(origin: string): string | null {
  try {
    return new URL(origin).host
  }
  catch {
    return null
  }
}

export function isCrossSiteWrite(method: string, pathname: string, headers: Headers): boolean {
  if (SAFE_METHODS.has(method.toUpperCase()) || !pathname.startsWith(API_PREFIX)) {
    return false
  }
  const site = headers['sec-fetch-site']
  if (site !== undefined && !ALLOWED_FETCH_SITES.has(site)) {
    return true
  }
  const origin = headers.origin
  return origin !== undefined && originHost(origin) !== headers.host
}
