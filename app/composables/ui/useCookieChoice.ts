import { computed, type WritableComputedRef } from 'vue'

export const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365

export function useCookieChoice<T extends string>(name: string, choices: readonly T[], fallback: T): WritableComputedRef<T> {
  const cookie = useCookie<string>(name, { default: () => fallback, sameSite: 'lax', maxAge: COOKIE_MAX_AGE_SECONDS })
  const isChoice = (value: string): value is T => (choices as readonly string[]).includes(value)
  return computed<T>({
    get: () => (isChoice(cookie.value) ? cookie.value : fallback),
    set: (value) => {
      cookie.value = value
    },
  })
}
