import { toSettings } from '../mappers/settings'
import type { SettingsRepository, SettingsService } from '../types/settings'

export function createSettingsService(repository: SettingsRepository): SettingsService {
  return {
    async get() {
      return toSettings(await repository.find())
    },

    async update(input) {
      return toSettings(await repository.save(input))
    },
  }
}
