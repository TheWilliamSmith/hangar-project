import type { H3Event } from 'h3'
import { createSettingsRepository } from '../repositories/settings-repository'
import { createSettingsService } from '../services/settings-service'
import type { SettingsService } from '../types/settings'

export function useSettingsService(_event: H3Event): SettingsService {
  return createSettingsService(createSettingsRepository(usePrisma()))
}
