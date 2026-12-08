import type { AsyncDataRequestStatus } from '#app'

export function isPending(status: AsyncDataRequestStatus): boolean {
  return status === 'pending' || status === 'idle'
}
