import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { useListKeyboard } from '../../../../app/composables/project/useListKeyboard'
import type { ListKeyHandlers } from '../../../../app/types/project/list-keys'
import type { ProjectNode } from '../../../../shared/types/project'
import { node } from '../../fixtures'

const web = node({ id: 'web', name: 'web', parentId: 'group', path: '/dev/group/web' })
const group = node({ id: 'group', name: 'group', path: '/dev/group' }, [web])
const solo = node({ id: 'solo', name: 'solo', path: '/dev/solo' })

async function setup(items: ProjectNode[] = [group, web, solo], collapsed = new Set<string>()) {
  const handlers: ListKeyHandlers = {
    action: vi.fn(),
    page: vi.fn(),
    toggleGroup: vi.fn(),
    isCollapsed: id => collapsed.has(id),
  }
  let selection: ReturnType<typeof useListKeyboard> | null = null
  const Host = defineComponent({
    setup() {
      selection = useListKeyboard(ref(items), handlers)
      return () => h('div', [h('input', { id: 'field' }), h('button', { id: 'button' }, 'Edit')])
    },
  })
  const wrapper = await mountSuspended(Host, { attachTo: document.body })
  const press = (key: string, target: EventTarget = window) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
    target.dispatchEvent(event)
    return event
  }
  return { wrapper, handlers, press, selected: () => selection?.selectedId.value }
}

describe('useListKeyboard', () => {
  it('moves the selection through the list', async () => {
    const { wrapper, press, selected } = await setup()

    press('j')
    expect(selected()).toBe('group')
    press('ArrowDown')
    press('j')
    press('j')
    expect(selected()).toBe('solo')
    press('k')
    expect(selected()).toBe('web')
    press('Home')
    expect(selected()).toBe('group')
    press('End')
    expect(selected()).toBe('solo')
    press('Escape')
    expect(selected()).toBeNull()
    wrapper.unmount()
  })

  it('runs project actions on the selected project only', async () => {
    const { wrapper, handlers, press } = await setup()

    const ignored = press('Enter')
    expect(handlers.action).not.toHaveBeenCalled()
    expect(ignored.defaultPrevented).toBe(false)

    press('j')
    expect(press('Enter').defaultPrevented).toBe(true)
    press('a')
    expect(handlers.action).toHaveBeenNthCalledWith(1, 'vscode', group)
    expect(handlers.action).toHaveBeenNthCalledWith(2, 'toggle-archive', group)
    wrapper.unmount()
  })

  it('runs page commands without a selection', async () => {
    const { wrapper, handlers, press } = await setup()

    press('/')
    press('?')
    expect(handlers.page).toHaveBeenNthCalledWith(1, 'focus-search')
    expect(handlers.page).toHaveBeenNthCalledWith(2, 'help')
    wrapper.unmount()
  })

  it('expands and collapses groups and climbs to the parent', async () => {
    const collapsed = new Set(['group'])
    const { wrapper, handlers, press, selected } = await setup([group, web, solo], collapsed)

    press('j')
    press('l')
    expect(handlers.toggleGroup).toHaveBeenCalledWith('group')
    collapsed.clear()
    press('h')
    expect(handlers.toggleGroup).toHaveBeenCalledTimes(2)
    press('j')
    press('ArrowLeft')
    expect(selected()).toBe('group')
    wrapper.unmount()
  })

  it('ignores keys typed in a field, on a focused button and under a dialog', async () => {
    const { wrapper, handlers, press, selected } = await setup()

    press('j', document.getElementById('field') as HTMLElement)
    expect(selected()).toBeNull()

    press('j')
    press('Enter', document.getElementById('button') as HTMLElement)
    expect(handlers.action).not.toHaveBeenCalled()

    const dialog = document.createElement('div')
    dialog.setAttribute('role', 'dialog')
    document.body.append(dialog)
    press('j')
    expect(selected()).toBe('group')
    dialog.remove()
    wrapper.unmount()
  })
})
