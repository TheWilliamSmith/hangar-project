import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import LinkFormDialog from '../../../../../../app/components/project/details/links/LinkFormDialog.vue'

const baseProps = { open: true, link: null, pending: false, error: null }

function field(name: string): HTMLInputElement {
  const element = document.body.querySelector<HTMLInputElement>(`[name="${name}"]`)
  if (!element) {
    throw new Error(`Field ${name} not found`)
  }
  return element
}

function type(name: string, value: string): void {
  const element = field(name)
  element.value = value
  element.dispatchEvent(new Event('input'))
}

async function settle(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve))
}

async function submit(): Promise<void> {
  document.body.querySelector('form')?.dispatchEvent(new Event('submit'))
  await settle()
}

function currentIcon(): string | null {
  return document.body.querySelector('[data-testid="current-icon"] [data-icon]')?.getAttribute('data-icon') ?? null
}

describe('LinkFormDialog', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('suggests the icon and label from the URL', async () => {
    const wrapper = await mountSuspended(LinkFormDialog, { props: baseProps })

    type('url', 'https://linear.app/acme/project/hangar')
    await settle()
    await submit()

    expect(currentIcon()).toBe('linear')
    expect(wrapper.emitted('submit')?.[0]).toEqual([{ label: 'Linear', url: 'https://linear.app/acme/project/hangar', icon: 'linear' }])
  })

  it('keeps a picked icon when the URL changes', async () => {
    const wrapper = await mountSuspended(LinkFormDialog, { props: baseProps })

    document.body.querySelector<HTMLButtonElement>('[data-icon-option="rocket"]')?.click()
    await settle()
    type('url', 'https://www.figma.com/design/abc')
    type('label', 'Prod mockups')
    await settle()
    await submit()

    expect(wrapper.emitted('submit')?.[0]).toEqual([{ label: 'Prod mockups', url: 'https://www.figma.com/design/abc', icon: 'rocket' }])
  })

  it('rejects an unsafe URL', async () => {
    const wrapper = await mountSuspended(LinkFormDialog, { props: baseProps })

    type('url', 'javascript:alert(1)')
    type('label', 'Bad')
    await settle()
    await submit()

    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(field('url').classList).toContain('invalid')
    expect(document.body.textContent).toContain('Enter a full http:// or https:// URL without credentials')
  })

  it('prefills an existing link and keeps its icon', async () => {
    await mountSuspended(LinkFormDialog, {
      props: { ...baseProps, link: { label: 'Board', url: 'https://linear.app/acme', icon: 'kanban' } },
    })

    type('url', 'https://www.figma.com/design/abc')
    await settle()

    expect(field('label').value).toBe('Board')
    expect(currentIcon()).toBe('kanban')
    expect(document.body.textContent).toContain('Save link')
  })
})
