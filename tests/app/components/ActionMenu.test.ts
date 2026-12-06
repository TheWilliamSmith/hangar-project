import { mountSuspended } from '@nuxt/test-utils/runtime'
import { Pencil, Trash2 } from 'lucide-vue-next'
import { afterEach, describe, expect, it } from 'vitest'
import ActionMenu from '../../../app/components/ActionMenu.vue'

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
})
