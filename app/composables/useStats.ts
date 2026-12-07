import type { Ref } from 'vue'
import type { ProjectStats, StatsRange } from '../../shared/types/stats'

export function useStats(range: Ref<StatsRange>) {
  const timezone = new Date().getTimezoneOffset()
  const query = computed(() => ({ range: range.value, tz: timezone }))
  const { data, status, error, refresh } = useFetch<ProjectStats>('/api/stats', {
    key: 'stats',
    query,
    server: false,
    lazy: true,
  })

  const shown = ref<ProjectStats | null>(null)
  watch(data, (value) => {
    if (value) {
      shown.value = value
    }
  }, { immediate: true })

  const loading = computed(() => status.value === 'pending' || status.value === 'idle')
  const refreshing = ref(false)

  async function reload(): Promise<void> {
    refreshing.value = true
    try {
      data.value = await $fetch<ProjectStats>('/api/stats', { query: { ...query.value, refresh: '1' } })
    }
    finally {
      refreshing.value = false
    }
  }

  return { stats: shown, loading, refreshing, error, refresh, reload }
}
