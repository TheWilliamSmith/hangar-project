import type { ProjectInsight, ProjectInsights } from '../../shared/types/insight'

const EMPTY: ProjectInsight = { stacks: [], branch: null, remote: null }

export function useInsights() {
  const { data, refresh } = useFetch<ProjectInsights>('/api/insights', {
    key: 'insights',
    server: false,
    lazy: true,
    default: () => ({}),
  })

  function insightOf(id: string): ProjectInsight {
    return data.value?.[id] ?? EMPTY
  }

  return { insights: data, insightOf, refresh }
}
