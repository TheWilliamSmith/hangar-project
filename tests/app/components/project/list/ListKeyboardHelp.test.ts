import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ListKeyboardHelp from '../../../../../app/components/project/list/ListKeyboardHelp.vue'

describe('ListKeyboardHelp', () => {
  it('lists every shortcut by group with readable keys', async () => {
    const wrapper = await mountSuspended(ListKeyboardHelp, { props: { open: true } })
    const help = document.querySelector('[data-testid="keyboard-help"]')

    expect([...help?.querySelectorAll('h3') ?? []].map(title => title.textContent)).toEqual(['Navigate', 'Open', 'Manage', 'Page'])
    expect(help?.textContent).toContain('↓')
    expect(help?.textContent).toContain('Archive or unarchive')
    wrapper.unmount()
  })

  it('renders nothing when closed', async () => {
    const wrapper = await mountSuspended(ListKeyboardHelp, { props: { open: false } })

    expect(document.querySelector('[data-testid="keyboard-help"]')).toBeNull()
    wrapper.unmount()
  })
})
