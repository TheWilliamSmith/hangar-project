import { describe, expect, it } from 'vitest'
import { openProjectSchema } from '../../shared/schemas/launch'

describe('openProjectSchema', () => {
  it.each(['vscode', 'warp-tab', 'warp-window'])('accepts %s', (target) => {
    expect(openProjectSchema.parse({ target })).toEqual({ target })
  })

  it('rejects an unknown target', () => {
    expect(openProjectSchema.safeParse({ target: 'shell' }).success).toBe(false)
  })
})
