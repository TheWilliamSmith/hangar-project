import { computed } from 'vue'
import type { ProjectInsight, ProjectInsights } from '../../../shared/types/insight'

const EMPTY: ProjectInsight = { stacks: [], branch: null, remote: null }

export function useInsights() {
  const { data, status, refresh } = useFetch<ProjectInsights>('/api/insights', {
    key: 'insights',
    server: false,
    lazy: true,
    dedupe: 'defer',
    default: () => ({}),
  })

  function insightOf(id: string): ProjectInsight {
    return data.value?.[id] ?? EMPTY
  }

  const loading = computed(() => status.value === 'idle' || status.value === 'pending')

  return { insights: data, insightOf, loading, refresh }
}
