import type { ImportResult, ScanResult } from '../../../shared/types/scan'
import type { ImportItem } from '../../types/workspace/scan'

export function useScan() {
  const { data, status, error, refresh } = useFetch<ScanResult>('/api/scan', {
    key: 'scan',
    server: false,
    lazy: true,
  })

  async function importProjects(items: ImportItem[]): Promise<ImportResult> {
    const result = await $fetch<ImportResult>('/api/scan/import', { method: 'POST', body: { items } })
    await Promise.all([refresh(), refreshNuxtData(['projects', 'insights', 'health'])])
    return result
  }

  return { scan: data, status, error, refresh, importProjects }
}
