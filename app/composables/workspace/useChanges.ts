import { computed } from 'vue'
import type { ProjectChanges } from '../../../shared/types/changes'

export function useChanges() {
  const { data, status, error, refresh } = useFetch<ProjectChanges[]>('/api/changes', {
    key: 'changes',
    server: false,
    lazy: true,
    default: () => [],
  })

  const changes = computed(() => data.value ?? [])

  return { changes, status, error, refresh }
}
