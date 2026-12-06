import type { EventHandlerRequest, H3Event } from 'h3'
import { toHttpError } from '../errors/http'

export function defineServiceHandler<T>(handler: (event: H3Event<EventHandlerRequest>) => Promise<T>) {
  return defineEventHandler(async (event) => {
    try {
      return await handler(event)
    }
    catch (error) {
      const payload = toHttpError(error)
      if (payload) {
        throw createError({ statusCode: payload.statusCode, statusMessage: payload.message, message: payload.message })
      }
      throw error
    }
  })
}
