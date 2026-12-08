import { contentSecurityPolicy, createNonce, withNonce } from '../services/security/content-security-policy'

export default defineNitroPlugin((nitroApp) => {
  if (import.meta.dev) {
    return
  }
  nitroApp.hooks.hook('render:html', (html, { event }) => {
    const nonce = createNonce()
    html.head = withNonce(html.head, nonce)
    html.bodyAppend = withNonce(html.bodyAppend, nonce)
    setResponseHeader(event, 'content-security-policy', contentSecurityPolicy(nonce))
  })
})
