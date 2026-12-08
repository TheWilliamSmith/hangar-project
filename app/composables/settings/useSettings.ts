import { computed } from 'vue'
import type { UpdateSettingsInput } from '../../../shared/schemas/settings'
import { DEFAULT_SETTINGS, type Settings } from '../../../shared/types/settings'

export function useSettings() {
  const { data } = useFetch<Settings>('/api/settings', {
    key: 'settings',
    default: () => DEFAULT_SETTINGS,
  })

  const settings = computed(() => data.value ?? DEFAULT_SETTINGS)

  async function update(input: UpdateSettingsInput): Promise<void> {
    data.value = await $fetch<Settings>('/api/settings', { method: 'PATCH', body: input })
  }

  return { settings, update }
}
