import { mapWithLimit } from '../../lib/concurrency'
import type { PathValidator, ProjectRecord, ProjectRepository } from '../../types/project'
import type { CachedHistoryReader, StatsRequest, StatsService } from '../../types/stats'
import { buildStats } from './stats-aggregator'

const READ_CONCURRENCY = 4

export function createStatsService(
  repository: ProjectRepository,
  paths: PathValidator,
  histories: CachedHistoryReader,
  now: () => Date = () => new Date(),
): StatsService {
  async function historyOf(project: ProjectRecord) {
    const resolved = await paths.resolve(project.path).catch(() => null)
    return resolved ? histories.read(resolved).catch(() => null) : null
  }

  return {
    async get({ range, timezoneOffset, refresh }: StatsRequest) {
      if (refresh) {
        histories.clear()
      }
      const records = await repository.findAll()
      const parents = new Set(records.map(record => record.parentId).filter(id => id !== null))
      const loaded = await mapWithLimit(records, READ_CONCURRENCY, historyOf)
      return buildStats({
        projects: records.map((record, index) => ({
          id: record.id,
          lastOpenedAt: record.lastOpenedAt,
          container: parents.has(record.id),
          history: loaded[index] ?? null,
        })),
        range,
        now: now(),
        timezoneOffset,
      })
    },
  }
}
