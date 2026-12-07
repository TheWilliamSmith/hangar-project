import { describe, expect, it } from 'vitest'
import { updateSettingsSchema } from '../../shared/schemas/settings'

describe('updateSettingsSchema', () => {
  it.each(['new', 'current'])('accepts the %s VS Code window', (vscodeWindow) => {
    expect(updateSettingsSchema.parse({ vscodeWindow })).toEqual({ vscodeWindow })
  })

  it('rejects an unknown VS Code window', () => {
    expect(updateSettingsSchema.safeParse({ vscodeWindow: 'floating' }).success).toBe(false)
  })

  it('normalizes shortcut lists to the canonical order without duplicates', () => {
    expect(updateSettingsSchema.parse({ shortcuts: { cards: ['remote', 'vscode', 'remote'] } })).toEqual({ shortcuts: { cards: ['vscode', 'remote'] } })
  })

  it('rejects unknown shortcuts and places', () => {
    expect(updateSettingsSchema.safeParse({ shortcuts: { cards: ['teleport'] } }).success).toBe(false)
    expect(updateSettingsSchema.parse({ shortcuts: { dock: ['vscode'] } })).toEqual({ shortcuts: {} })
  })

  it('ignores unknown keys', () => {
    expect(updateSettingsSchema.parse({ theme: 'dark' })).toEqual({})
  })
})
