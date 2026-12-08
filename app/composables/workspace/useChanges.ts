import { computed, ref, watch } from 'vue'
import type { ChangesSnapshot } from '../../../shared/types/changes'
import { isStaleSnapshot } from '../../utils/workspace/changes'

export function useChanges() {
  const { data, status, error } = useFetch<ChangesSnapshot>('/api/changes', {
    key: 'changes',
    server: false,
    lazy: true,
  })

  const refreshing = ref(false)
  const refreshError = ref<unknown>(null)

  async function revalidate(): Promise<void> {
    refreshing.value = true
    refreshError.value = null
    try {
      data.value = await $fetch<ChangesSnapshot>('/api/changes', { query: { refresh: '1' } })
    }
    catch (failure) {
      refreshError.value = failure
    }
    finally {
      refreshing.value = false
    }
  }

  const stopRevalidation = watch(data, (snapshot) => {
    if (!snapshot) {
      return
    }
    stopRevalidation()
    if (isStaleSnapshot(snapshot, new Date())) {
      void revalidate()
    }
  })

  const changes = computed(() => data.value?.changes ?? [])
  const failure = computed(() => error.value ?? refreshError.value)

  return { changes, status, error: failure, refreshing, revalidate }
}
