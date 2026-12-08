import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createSettingsRepository } from '../../../../server/repositories/settings-repository'
import { createSettingsService } from '../../../../server/services/settings/settings-service'
import type { SettingsService } from '../../../../server/types/settings'
import { DEFAULT_SETTINGS } from '../../../../shared/types/settings'
import { createTestDatabase, type TestDatabase } from '../../../helpers/database'

describe('SettingsService', () => {
  let database: TestDatabase
  let service: SettingsService

  beforeAll(async () => {
    database = await createTestDatabase()
    service = createSettingsService(createSettingsRepository(database.prisma))
  })

  afterAll(async () => {
    await database.dispose()
  })

  beforeEach(async () => {
    await database.prisma.settings.deleteMany()
  })

  it('returns the defaults before anything is saved', async () => {
    await expect(service.get()).resolves.toEqual(DEFAULT_SETTINGS)
  })

  it('saves a single settings row and keeps untouched values', async () => {
    await service.update({ vscodeWindow: 'current' })
    await service.update({ shortcuts: { cards: ['remote', 'vscode'] } })

    await expect(service.get()).resolves.toEqual({
      vscodeWindow: 'current',
      shortcuts: { ...DEFAULT_SETTINGS.shortcuts, cards: ['vscode', 'remote'] },
    })
    await expect(database.prisma.settings.count()).resolves.toBe(1)
  })

  it('allows a place without any shortcut', async () => {
    await expect(service.update({ shortcuts: { sidebar: [] } })).resolves.toMatchObject({ shortcuts: { sidebar: [] } })
  })

  it('falls back to defaults for unknown stored values', async () => {
    await database.prisma.settings.create({ data: { id: 1, vscodeWindow: 'floating', shortcuts: '{"cards":["teleport"]' } })

    await expect(service.get()).resolves.toEqual(DEFAULT_SETTINGS)
  })
})
