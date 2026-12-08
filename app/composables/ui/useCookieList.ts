import { computed, type WritableComputedRef } from 'vue'
import { COOKIE_MAX_AGE_SECONDS } from './useCookieChoice'

export function useCookieList<T extends string>(name: string, choices: readonly T[], fallback: readonly T[]): WritableComputedRef<T[]> {
  const cookie = useCookie<unknown>(name, { default: () => [...fallback], sameSite: 'lax', maxAge: COOKIE_MAX_AGE_SECONDS })
  return computed<T[]>({
    get: () => (Array.isArray(cookie.value) ? choices.filter(choice => (cookie.value as unknown[]).includes(choice)) : [...fallback]),
    set: (value) => {
      cookie.value = choices.filter(choice => value.includes(choice))
    },
  })
}
