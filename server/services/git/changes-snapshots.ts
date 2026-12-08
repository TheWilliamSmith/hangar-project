import type { ChangesSnapshot, ProjectChanges } from '../../../shared/types/changes'
import type { ChangesRequest, ChangesSnapshots } from '../../types/changes'

export function createChangesSnapshots(now: () => Date = () => new Date()): ChangesSnapshots {
  let latest: ChangesSnapshot | null = null
  let pending: Promise<ChangesSnapshot> | null = null

  async function check(load: () => Promise<ProjectChanges[]>): Promise<ChangesSnapshot> {
    const checkedAt = now().toISOString()
    latest = { changes: await load(), checkedAt }
    return latest
  }

  return {
    read({ refresh }: ChangesRequest, load: () => Promise<ProjectChanges[]>): Promise<ChangesSnapshot> {
      if (!refresh && latest) {
        return Promise.resolve(latest)
      }
      pending ??= check(load).finally(() => {
        pending = null
      })
      return pending
    },
  }
}
