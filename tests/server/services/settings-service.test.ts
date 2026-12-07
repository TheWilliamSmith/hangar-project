import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createSettingsRepository } from '../../../server/repositories/settings-repository'
import { createSettingsService } from '../../../server/services/settings-service'
import type { SettingsService } from '../../../server/types/settings'
import { DEFAULT_SETTINGS } from '../../../shared/types/settings'
import { createTestDatabase, type TestDatabase } from '../../helpers/database'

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

  it('saves a single settings row and reads it back', async () => {
    await expect(service.update({ vscodeWindow: 'current' })).resolves.toEqual({ vscodeWindow: 'current' })
    await expect(service.update({})).resolves.toEqual({ vscodeWindow: 'current' })

    await expect(service.get()).resolves.toEqual({ vscodeWindow: 'current' })
    await expect(database.prisma.settings.count()).resolves.toBe(1)
  })

  it('falls back to the default for an unknown stored value', async () => {
    await database.prisma.settings.create({ data: { id: 1, vscodeWindow: 'floating' } })

    await expect(service.get()).resolves.toEqual(DEFAULT_SETTINGS)
  })
})
