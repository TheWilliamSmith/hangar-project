import { describe, expect, it } from 'vitest'
import { isCrossSiteWrite } from '../../../../server/services/security/request-origin'

const host = 'hangar.localhost:8088'

describe('isCrossSiteWrite', () => {
  it('lets reads and pages through', () => {
    expect(isCrossSiteWrite('GET', '/api/projects', { host, 'sec-fetch-site': 'cross-site', 'origin': 'https://evil.example' })).toBe(false)
    expect(isCrossSiteWrite('POST', '/projects', { host, origin: 'https://evil.example' })).toBe(false)
  })

  it('accepts writes from Hangar itself or without browser headers', () => {
    expect(isCrossSiteWrite('POST', '/api/projects/a/run', { host, 'sec-fetch-site': 'same-origin', 'origin': `http://${host}` })).toBe(false)
    expect(isCrossSiteWrite('PATCH', '/api/projects/a', { host })).toBe(false)
  })

  it.each([
    ['another site', { 'sec-fetch-site': 'cross-site', 'origin': 'https://evil.example' }],
    ['another local port', { 'sec-fetch-site': 'same-site', 'origin': 'http://localhost:5173' }],
    ['an older browser on another origin', { origin: 'https://evil.example' }],
    ['a sandboxed frame', { origin: 'null' }],
  ])('refuses a write from %s', (_, headers) => {
    expect(isCrossSiteWrite('POST', '/api/projects/a/run', { host, ...headers })).toBe(true)
    expect(isCrossSiteWrite('delete', '/api/projects/a', { host, ...headers })).toBe(true)
  })
})
