import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import CommandPalette from '../../../../app/components/layout/CommandPalette.vue'
import { node } from '../../fixtures'

const hangar = node({ id: 'hangar', name: 'hangar', pinned: true })
const api = node({ id: 'api', name: 'onypets-api', parentId: 'onypets' })
const onypets = node({ id: 'onypets', name: 'ONYPETS' }, [api])
const props = { open: true, projects: [onypets, hangar] }

function input(): HTMLInputElement {
  const element = document.body.querySelector<HTMLInputElement>('input[name="palette"]')
  if (!element) {
    throw new Error('Palette input not found')
  }
  return element
}

async function type(value: string): Promise<void> {
  input().value = value
  input().dispatchEvent(new Event('input'))
  await new Promise(resolve => setTimeout(resolve))
}

async function press(key: string, options: KeyboardEventInit = {}): Promise<void> {
  input().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...options }))
  await new Promise(resolve => setTimeout(resolve))
}

function names(): string[] {
  return [...document.body.querySelectorAll('[data-testid="palette-result"] .result-name')].map(item => item.textContent?.trim() ?? '')
}

describe('CommandPalette', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('lists pinned projects first and shows the group trail', async () => {
    await mountSuspended(CommandPalette, { props })

    expect(names()).toEqual(['hangar', 'ONYPETS', 'onypets-api'])
    expect(document.body.querySelector('.result-trail')?.textContent).toBe('ONYPETS')
  })

  it('filters while typing', async () => {
    await mountSuspended(CommandPalette, { props })

    await type('api')

    expect(names()).toEqual(['onypets-api'])
  })

  it('opens the active project in VS Code on Enter', async () => {
    const wrapper = await mountSuspended(CommandPalette, { props })

    await press('ArrowDown')
    await press('Enter')

    expect(wrapper.emitted('launch')).toEqual([[onypets, 'vscode']])
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it.each([
    [{ metaKey: true }, 'warp-tab'],
    [{ ctrlKey: true }, 'warp-tab'],
    [{ shiftKey: true }, 'warp-window'],
  ])('opens in Warp with modifiers %o', async (modifiers, target) => {
    const wrapper = await mountSuspended(CommandPalette, { props })

    await press('Enter', modifiers)

    expect(wrapper.emitted('launch')).toEqual([[hangar, target]])
  })

  it('wraps around with the arrow keys', async () => {
    const wrapper = await mountSuspended(CommandPalette, { props })

    await press('ArrowUp')
    await press('Enter')

    expect(wrapper.emitted('launch')?.[0]).toEqual([api, 'vscode'])
  })

  it('closes on Escape without launching', async () => {
    const wrapper = await mountSuspended(CommandPalette, { props })

    await press('Escape')

    expect(wrapper.emitted('close')).toHaveLength(1)
    expect(wrapper.emitted('launch')).toBeUndefined()
  })

  it('shows an empty state', async () => {
    await mountSuspended(CommandPalette, { props })

    await type('zzz')

    expect(document.body.textContent).toContain('No project matches "zzz".')
  })
})
