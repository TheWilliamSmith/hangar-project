import { describe, expect, it } from 'vitest'
import { updateSettingsSchema } from '../../shared/schemas/settings'

describe('updateSettingsSchema', () => {
  it.each(['new', 'current'])('accepts the %s VS Code window', (vscodeWindow) => {
    expect(updateSettingsSchema.parse({ vscodeWindow })).toEqual({ vscodeWindow })
  })

  it('rejects an unknown VS Code window', () => {
    expect(updateSettingsSchema.safeParse({ vscodeWindow: 'floating' }).success).toBe(false)
  })

  it('ignores unknown keys', () => {
    expect(updateSettingsSchema.parse({ theme: 'dark' })).toEqual({})
  })
})
