import type { UpdateSettingsInput } from '../../shared/schemas/settings'
import type { Settings } from '../../shared/types/settings'

export interface SettingsRecord {
  vscodeWindow: string
  shortcuts: string
}

export interface SettingsRepository {
  find(): Promise<SettingsRecord | null>
  save(data: SettingsRecord): Promise<SettingsRecord>
}

export interface SettingsService {
  get(): Promise<Settings>
  update(input: UpdateSettingsInput): Promise<Settings>
}
