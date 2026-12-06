import type { HealthReport } from '../../shared/types/health'

export function useHealth() {
  const { data } = useFetch<HealthReport>('/api/health', {
    key: 'health',
    ignoreResponseError: true,
  })
  return { health: data }
}
