import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { readBody } from 'h3'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ProjectLinksSection from '../../../../../../app/components/project/details/links/ProjectLinksSection.vue'
import { project } from '../../../../fixtures'

const saved: unknown[] = []

registerEndpoint('/api/projects', { method: 'GET', handler: () => [] })
registerEndpoint('/api/insights', { method: 'GET', handler: () => ({}) })
registerEndpoint('/api/projects/api', {
  method: 'PATCH',
  handler: async (event) => {
    const body = await readBody(event)
    saved.push(body)
    return body
  },
})

const linked = project({
  id: 'api',
  name: 'api',
  links: [
    { label: 'Local', url: 'http://localhost:3000/', icon: 'laptop' },
    { label: 'Board', url: 'https://linear.app/acme', icon: 'linear' },
  ],
})

function mount(target = linked, detected: typeof linked.links = []) {
  return mountSuspended(ProjectLinksSection, { props: { project: target, detected } })
}

async function settle(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve))
}

describe('ProjectLinksSection', () => {
  beforeEach(() => {
    saved.length = 0
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('lists the links in order with their icon', async () => {
    const wrapper = await mount()
    const rows = wrapper.findAll('[data-testid="project-link"]')

    expect(rows.map(row => row.find('.link-name').text())).toEqual(['Local', 'Board'])
    expect(rows[1]?.find('[data-icon]').attributes('data-icon')).toBe('linear')
    expect(rows[0]?.find('button[title="Move up"]').attributes('disabled')).toBeDefined()
  })

  it('adds a link from the plus button', async () => {
    const wrapper = await mount()

    await wrapper.find('[data-testid="add-link"]').trigger('click')
    await settle()
    const url = document.body.querySelector<HTMLInputElement>('[name="url"]')!
    url.value = 'https://www.figma.com/design/abc'
    url.dispatchEvent(new Event('input'))
    await settle()
    document.body.querySelector('form')?.dispatchEvent(new Event('submit'))

    await vi.waitFor(() => expect(saved).toEqual([{ links: [...linked.links, { label: 'Figma', url: 'https://www.figma.com/design/abc', icon: 'figma' }] }]))
  })

  it('moves a link down', async () => {
    const wrapper = await mount()

    await wrapper.find('button[aria-label="Move Local down"]').trigger('click')

    await vi.waitFor(() => expect(saved).toEqual([{ links: [linked.links[1], linked.links[0]] }]))
  })

  it('deletes a link after confirmation', async () => {
    const wrapper = await mount()

    await wrapper.find('button[aria-label="Delete Local"]').trigger('click')
    await settle()
    expect(document.body.textContent).toContain('“Local” will be removed from api.')
    document.body.querySelector<HTMLButtonElement>('.btn-danger')?.click()

    await vi.waitFor(() => expect(saved).toEqual([{ links: [linked.links[1]] }]))
  })

  it('lists detected links that are not saved yet and saves one on demand', async () => {
    const detected = [
      { label: 'Repository', url: 'https://github.com/me/api', icon: 'github' as const },
      { label: 'Linear', url: 'https://linear.app/acme/', icon: 'linear' as const },
    ]
    const wrapper = await mount(linked, detected)
    const rows = wrapper.findAll('[data-testid="detected-link"]')

    expect(rows.map(row => row.find('.link-name').text())).toEqual(['Repository'])
    expect(rows[0]?.text()).toContain('detected')
    await rows[0]?.find('button[aria-label="Save Repository to the project links"]').trigger('click')

    await vi.waitFor(() => expect(saved).toEqual([{ links: [...linked.links, detected[0]] }]))
  })

  it('shows only a hint when there is nothing to list, the plus button being the way to add', async () => {
    const wrapper = await mount(project({ id: 'api', links: [] }))

    expect(wrapper.text()).toContain('No links yet')
    expect(wrapper.findAll('button').map(button => button.attributes('aria-label'))).toEqual(['Add link'])
  })
})
