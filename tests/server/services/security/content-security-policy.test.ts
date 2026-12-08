import { describe, expect, it } from 'vitest'
import { contentSecurityPolicy, createNonce, withNonce } from '../../../../server/services/security/content-security-policy'

describe('content security policy', () => {
  it('allows only same-origin scripts and the scripts carrying the nonce', () => {
    expect(contentSecurityPolicy('abc=')).toBe(
      'default-src \'self\'; script-src \'self\' \'nonce-abc=\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data:; '
      + 'connect-src \'self\'; object-src \'none\'; frame-ancestors \'none\'; base-uri \'none\'; form-action \'self\'',
    )
  })

  it('never allows inline scripts or eval', () => {
    const policy = contentSecurityPolicy(createNonce())

    expect(policy).not.toContain('unsafe-eval')
    expect(policy.split('; ').find(directive => directive.startsWith('script-src'))).not.toContain('unsafe-inline')
  })

  it('creates a fresh base64 nonce of 128 bits each time', () => {
    const nonce = createNonce()

    expect(nonce).toMatch(/^[\w+/]{22}==$/)
    expect(createNonce()).not.toBe(nonce)
  })

  it('stamps the nonce on every script tag of the given chunks only', () => {
    const chunks = [
      '<title>x</title><script type="importmap">{}</script>',
      '<script>window.__NUXT__={}</script><script type="application/json" id="__NUXT_DATA__">[]</script>',
      '<script nonce="kept">a</script><scripts></scripts><script-x></script-x>',
    ]

    expect(withNonce(chunks, 'n0')).toEqual([
      '<title>x</title><script nonce="n0" type="importmap">{}</script>',
      '<script nonce="n0">window.__NUXT__={}</script><script nonce="n0" type="application/json" id="__NUXT_DATA__">[]</script>',
      '<script nonce="kept">a</script><scripts></scripts><script-x></script-x>',
    ])
  })
})
