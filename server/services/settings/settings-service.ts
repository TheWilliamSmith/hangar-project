import { toSettings, toSettingsRecord } from '../../mappers/settings'
import type { SettingsRepository, SettingsService } from '../../types/settings'

export function createSettingsService(repository: SettingsRepository): SettingsService {
  async function get() {
    return toSettings(await repository.find())
  }

  return {
    get,

    async update(input) {
      const current = await get()
      const next = {
        vscodeWindow: input.vscodeWindow ?? current.vscodeWindow,
        shortcuts: { ...current.shortcuts, ...input.shortcuts },
      }
      return toSettings(await repository.save(toSettingsRecord(next)))
    },
  }
}
