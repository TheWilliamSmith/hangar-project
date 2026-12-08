import { onBeforeUnmount, onMounted } from 'vue'
import type { FolderState, HealthReport } from '../../../shared/types/health'
import { folderStateOf } from '../../utils/project/health'

export function useHealth() {
  const { data, refresh } = useFetch<HealthReport>('/api/health', {
    key: 'health',
    ignoreResponseError: true,
  })

  function folderState(projectId: string): FolderState | null {
    return folderStateOf(data.value, projectId)
  }

  return { health: data, refresh, folderState }
}

export function useHealthRefreshOnFocus(): void {
  const { refresh } = useHealth()

  function onVisible(): void {
    if (document.visibilityState === 'visible') {
      void refresh()
    }
  }

  onMounted(() => document.addEventListener('visibilitychange', onVisible))
  onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVisible))
}
