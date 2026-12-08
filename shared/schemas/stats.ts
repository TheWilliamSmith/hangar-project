import { STATS_RANGES } from '../types/stats'
import { z } from './zod'

const MAX_OFFSET_MINUTES = 840

export const statsQuerySchema = z.object({
  range: z.enum(STATS_RANGES).default('30d'),
  tz: z.coerce.number().int().min(-MAX_OFFSET_MINUTES).max(MAX_OFFSET_MINUTES).default(0),
  refresh: z.enum(['0', '1']).default('0').transform(value => value === '1'),
})

export type StatsQuery = z.infer<typeof statsQuerySchema>
