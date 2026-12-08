import { ref } from 'vue'
import { type ConfigImportResult, MAX_CONFIG_BYTES } from '../../../shared/types/config'
import { errorMessage } from '../../utils/ui/errors'

const NOT_JSON = 'This file is not valid JSON'
const TOO_LARGE = `This file is larger than ${MAX_CONFIG_BYTES / 1024 / 1024} MiB`

export function useConfigTransfer() {
  const fileName = ref<string | null>(null)
  const config = ref<unknown>(null)
  const preview = ref<ConfigImportResult | null>(null)
  const result = ref<ConfigImportResult | null>(null)
  const pending = ref(false)
  const error = ref<string | null>(null)

  function reset(): void {
    fileName.value = null
    config.value = null
    preview.value = null
  }

  function send(apply: boolean): Promise<ConfigImportResult> {
    return $fetch<ConfigImportResult>('/api/config/import', { method: 'POST', body: { config: config.value, apply } })
  }

  async function attempt(action: () => Promise<void>): Promise<void> {
    pending.value = true
    error.value = null
    try {
      await action()
    }
    catch (failure) {
      error.value = errorMessage(failure)
      reset()
    }
    finally {
      pending.value = false
    }
  }

  async function choose(file: File): Promise<void> {
    reset()
    result.value = null
    error.value = null
    if (file.size > MAX_CONFIG_BYTES) {
      error.value = TOO_LARGE
      return
    }
    await attempt(async () => {
      try {
        config.value = JSON.parse(await file.text())
      }
      catch {
        throw new Error(NOT_JSON)
      }
      fileName.value = file.name
      preview.value = await send(false)
    })
  }

  function apply(): Promise<void> {
    return attempt(async () => {
      result.value = await send(true)
      reset()
      await refreshNuxtData(['projects', 'settings', 'insights', 'health'])
    })
  }

  return { fileName, preview, result, pending, error, choose, apply, cancel: reset }
}
