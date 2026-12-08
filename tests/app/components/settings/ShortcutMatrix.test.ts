import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { readBody } from 'h3'
import { describe, expect, it, vi } from 'vitest'
import ShortcutMatrix from '../../../../app/components/settings/ShortcutMatrix.vue'
import { DEFAULT_SETTINGS } from '../../../../shared/types/settings'

const saved: unknown[] = []

registerEndpoint('/api/settings', {
  method: 'GET',
  handler: () => DEFAULT_SETTINGS,
})
registerEndpoint('/api/settings', {
  method: 'PATCH',
  handler: async (event) => {
    const body = await readBody(event)
    saved.push(body)
    return { ...DEFAULT_SETTINGS, shortcuts: { ...DEFAULT_SETTINGS.shortcuts, ...body.shortcuts } }
  },
})

describe('ShortcutMatrix', () => {
  it('shows one switch per shortcut and place, checked from the settings', async () => {
    const wrapper = await mountSuspended(ShortcutMatrix)

    expect(wrapper.findAll('[data-testid="shortcut-row"] th').map(cell => cell.text())).toEqual([
      'VS Code',
      'Warp tab',
      'Warp window',
      'Run',
      'Remote repository',
      'Project links',
      'Details page',
    ])
    expect(wrapper.findAll('input[data-place="cards"]').map(input => (input.element as HTMLInputElement).checked)).toEqual([true, true, false, false, false, false, false])
  })

  it('saves the new list for the changed place', async () => {
    const wrapper = await mountSuspended(ShortcutMatrix)

    await wrapper.find('input[data-place="sidebar"][data-shortcut="remote"]').setValue(true)

    await vi.waitFor(() => expect(saved).toEqual([{ shortcuts: { sidebar: ['vscode', 'warp-tab', 'remote'] } }]))
  })
})
