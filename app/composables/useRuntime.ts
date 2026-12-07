import type { RuntimeOverview } from '../../shared/types/runtime'

const POLL_MS = 10_000

export function useRuntime() {
  const { data, status, error, refresh } = useFetch<RuntimeOverview>('/api/runtime', {
    key: 'runtime',
    server: false,
    lazy: true,
  })

  const overview = computed(() => data.value ?? null)
  const loading = computed(() => !data.value && (status.value === 'pending' || status.value === 'idle'))
  let timer: ReturnType<typeof setInterval> | null = null

  function poll(): void {
    if (document.visibilityState === 'visible' && status.value !== 'pending') {
      void refresh()
    }
  }

  onMounted(() => {
    timer = setInterval(poll, POLL_MS)
    document.addEventListener('visibilitychange', poll)
  })

  onBeforeUnmount(() => {
    if (timer) {
      clearInterval(timer)
    }
    document.removeEventListener('visibilitychange', poll)
  })

  return { overview, loading, status, error, refresh }
}
