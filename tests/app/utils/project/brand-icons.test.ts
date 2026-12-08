import { describe, expect, it } from 'vitest'
import { remoteIconOf } from '../../../../app/utils/project/brand-icons'
import { REMOTE_PROVIDERS } from '../../../../shared/types/insight'

describe('brand icons', () => {
  it('returns one stable icon per remote provider', () => {
    const icons = REMOTE_PROVIDERS.map(remoteIconOf)

    expect(new Set(icons).size).toBe(REMOTE_PROVIDERS.length)
    expect(remoteIconOf('github')).toBe(icons[0])
  })
})
