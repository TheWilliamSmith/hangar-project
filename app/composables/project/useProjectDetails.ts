import type { MaybeRefOrGetter } from 'vue'
import { computed, toValue } from 'vue'
import type { ProjectDetails } from '../../../shared/types/details'

export function useProjectDetails(id: MaybeRefOrGetter<string>) {
  const url = computed(() => `/api/projects/${encodeURIComponent(toValue(id))}/details`)
  const { data, status, error, refresh } = useFetch<ProjectDetails>(url, {
    key: computed(() => `project-details-${toValue(id)}`),
  })

  return { details: data, status, error, refresh }
}
