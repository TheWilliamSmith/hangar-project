import { isCrossSiteWrite } from '../services/security/request-origin'

export default defineEventHandler((event) => {
  const headers = getRequestHeaders(event)
  if (isCrossSiteWrite(event.method, getRequestURL(event).pathname, headers)) {
    throw createError({ statusCode: 403, statusMessage: 'Cross-site request refused', message: 'Cross-site request refused' })
  }
})
