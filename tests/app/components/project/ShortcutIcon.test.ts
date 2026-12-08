import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ShortcutIcon from '../../../../app/components/project/ShortcutIcon.vue'

describe('ShortcutIcon', () => {
  it('shows the official VS Code icon', async () => {
    const wrapper = await mountSuspended(ShortcutIcon, { props: { shortcut: 'vscode', size: 20 } })
    const image = wrapper.find('img[data-brand="vscode"]')

    expect(image.attributes()).toMatchObject({ src: '/brands/vscode.svg', width: '20', height: '20', alt: '' })
  })

  it('shows the Warp logo, with a window badge for the window shortcut', async () => {
    const tab = await mountSuspended(ShortcutIcon, { props: { shortcut: 'warp-tab' } })
    const window = await mountSuspended(ShortcutIcon, { props: { shortcut: 'warp-window' } })

    expect(tab.find('svg[data-brand="warp"]').exists()).toBe(true)
    expect(tab.find('.brand-icon-badge').exists()).toBe(false)
    expect(window.find('[data-brand="warp-window"] svg[data-brand="warp"]').exists()).toBe(true)
    expect(window.find('.brand-icon-badge').exists()).toBe(true)
  })

  it('shows the provider logo for the remote shortcut', async () => {
    const github = await mountSuspended(ShortcutIcon, { props: { shortcut: 'remote', remote: { provider: 'github', url: 'https://github.com/me/hangar' } } })
    const generic = await mountSuspended(ShortcutIcon, { props: { shortcut: 'remote' } })

    expect(github.find('[data-provider="github"]').exists()).toBe(true)
    expect(generic.find('[data-provider="other"]').exists()).toBe(true)
  })
})
