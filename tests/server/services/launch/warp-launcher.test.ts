import { describe, expect, it } from 'vitest'
import { createWarpLauncher } from '../../../../server/services/launch/warp-launcher'

describe('createWarpLauncher', () => {
  it('writes the tab config and returns its Warp link', async () => {
    const written: string[] = []
    const launcher = createWarpLauncher({
      write: async (stem) => {
        written.push(stem)
      },
    })

    await expect(launcher.launch({ stem: 'hangar_abc', name: 'Hangar: api', directory: '/dev/api', commands: ['pnpm dev'] })).resolves.toEqual({
      url: 'warp://tab_config/hangar_abc',
    })
    expect(written).toEqual(['hangar_abc'])
  })

  it('refuses a folder Warp would read as a parameter', async () => {
    const launcher = createWarpLauncher({ write: async () => {} })

    await expect(launcher.launch({ stem: 'hangar_abc', name: 'x', directory: '/dev/{{x}}', commands: ['ls'] })).rejects.toMatchObject({ kind: 'invalid_path' })
  })
})
