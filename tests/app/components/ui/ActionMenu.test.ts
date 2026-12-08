import { mountSuspended } from '@nuxt/test-utils/runtime'
import { Pencil, Trash2 } from 'lucide-vue-next'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ActionMenu from '../../../../app/components/ui/ActionMenu.vue'

const props = {
  label: 'Actions',
  items: [
    { key: 'edit', label: 'Edit', icon: Pencil },
    { key: 'remove', label: 'Delete', icon: Trash2, danger: true },
  ],
}

describe('ActionMenu', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('is closed by default and opens on click', async () => {
    const wrapper = await mountSuspended(ActionMenu, { props })
    const trigger = wrapper.find('[aria-label="Actions"]')

    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    await trigger.trigger('click')

    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(wrapper.findAll('[role="menuitem"]').map(item => item.text())).toEqual(['Edit', 'Delete'])
    expect(wrapper.find('[data-key="remove"]').classes()).toContain('danger')
  })

  it('emits the selected key and closes', async () => {
    const wrapper = await mountSuspended(ActionMenu, { props })

    await wrapper.find('[aria-label="Actions"]').trigger('click')
    await wrapper.find('[data-key="edit"]').trigger('click')

    expect(wrapper.emitted('select')).toEqual([['edit']])
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('closes on Escape', async () => {
    const wrapper = await mountSuspended(ActionMenu, { props })

    await wrapper.find('[aria-label="Actions"]').trigger('click')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()

    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it('closes on a click outside', async () => {
    const wrapper = await mountSuspended(ActionMenu, { props, attachTo: document.body })

    await wrapper.find('[aria-label="Actions"]').trigger('click')
    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    await wrapper.vm.$nextTick()

    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  it.each([
    [800, false],
    [100, true],
  ])('opens downward or upward depending on the room below the trigger (%s px left)', async (roomBelow, upward) => {
    const wrapper = await mountSuspended(ActionMenu, { props })
    const trigger = wrapper.find('[aria-label="Actions"]')
    const top = window.innerHeight - roomBelow - 30
    vi.spyOn(trigger.element, 'getBoundingClientRect').mockReturnValue({ top, bottom: top + 30 } as DOMRect)

    await trigger.trigger('click')

    expect(wrapper.find('[role="menu"]').classes().includes('upward')).toBe(upward)
  })

  it('aligns the list to the end of the trigger unless asked otherwise', async () => {
    const end = await mountSuspended(ActionMenu, { props })
    const start = await mountSuspended(ActionMenu, { props: { ...props, align: 'start' as const } })

    await end.find('[aria-label="Actions"]').trigger('click')
    await start.find('[aria-label="Actions"]').trigger('click')

    expect(end.find('[role="menu"]').classes()).toContain('end')
    expect(start.find('[role="menu"]').classes()).toContain('start')
  })
})
