import type { RemoteProvider } from '../../../shared/types/insight'
import type { ActivityStatus } from '../../../shared/types/stats'
import type { RankedRow } from '../charts/chart-data'

export interface RankedProjectRow extends RankedRow {
  status: ActivityStatus
}

export interface StackShareRow extends RankedRow {
  icon: string
  color: string
}

export interface RemoteShareRow extends RankedRow {
  provider: RemoteProvider | null
}

export type RemoteKind = RemoteProvider | 'none'

export interface ShareRow<T extends string> {
  key: T
  count: number
  share: number
}
