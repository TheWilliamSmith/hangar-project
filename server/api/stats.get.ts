import { statsQuerySchema } from '../../shared/schemas/stats'

export default defineServiceHandler((event) => {
  const { range, tz, refresh } = readQueryInput(event, statsQuerySchema)
  return useStatsService(event).get({ range, timezoneOffset: tz, refresh })
})
