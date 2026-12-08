import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import ProjectFormDialog from '../../../../../app/components/project/dialogs/ProjectFormDialog.vue'
import { project } from '../../../fixtures'

const baseProps = { open: true, project: null, groups: [], tags: [{ tag: 'nuxt', count: 3 }], pending: false, error: null }
const group = { id: 'group', name: 'group', path: '/Users/dev/group', trail: [] }
const web = { id: 'web', name: 'web', path: '/Users/dev/web', trail: [] }

function field(name: string): HTMLInputElement | HTMLSelectElement {
  const element = document.body.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`)
  if (!element) {
    throw new Error(`Field ${name} not found`)
  }
  return element
}

async function type(name: string, value: string): Promise<void> {
  const element = field(name)
  element.value = value
  element.dispatchEvent(new Event('input'))
  element.dispatchEvent(new Event('change'))
}

async function submit(): Promise<void> {
  document.body.querySelector('form')?.dispatchEvent(new Event('submit'))
  await new Promise(resolve => setTimeout(resolve))
}

describe('ProjectFormDialog', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('emits a normalized payload for a new project', async () => {
    const wrapper = await mountSuspended(ProjectFormDialog, {
      props: { ...baseProps, groups: [group, web] },
    })

    await type('path', '/Users/dev/group/api')
    field('path').dispatchEvent(new Event('blur'))
    field('parentId').dispatchEvent(new Event('focus'))
    await type('parentId', 'gro')
    await new Promise(resolve => setTimeout(resolve))
    document.body.querySelector<HTMLElement>('[data-testid="group-result"]')?.click()
    field('tags').dispatchEvent(new Event('focus'))
    await type('tags', 'nu')
    field('tags').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    await type('tags', 'api')
    field('tags').dispatchEvent(new Event('blur'))
    await submit()

    expect(wrapper.emitted('submit')?.[0]).toEqual([
      { name: 'api', path: '/Users/dev/group/api', parentId: 'group', pinned: false, tags: ['nuxt', 'api'] },
    ])
  })

  it('shows field errors and does not emit for invalid input', async () => {
    const wrapper = await mountSuspended(ProjectFormDialog, { props: baseProps })

    await type('path', 'relative/path')
    await submit()

    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(document.body.textContent).toContain('Path must be absolute or start with ~/')
    expect(document.body.textContent).toContain('Name is required')
  })

  it('prefills the form when editing', async () => {
    const editing = project({ id: 'api', name: 'api', path: '/Users/dev/group/api', parentId: 'group', tags: ['nuxt'], pinned: true })
    await mountSuspended(ProjectFormDialog, {
      props: { ...baseProps, project: editing, groups: [group, web] },
    })

    expect(field('name').value).toBe('api')
    expect([...document.body.querySelectorAll('[data-testid="picked-tag"]')].map(tag => tag.textContent?.trim())).toEqual(['nuxt'])
    expect(field('parentId').value).toBe('group')
    expect(document.body.textContent).toContain('Save changes')
  })

  it('suggests the group whose folder contains the project folder', async () => {
    const wrapper = await mountSuspended(ProjectFormDialog, { props: { ...baseProps, groups: [web, group] } })

    await type('path', '~/group/api')
    await new Promise(resolve => setTimeout(resolve))
    document.body.querySelector<HTMLElement>('[data-testid="group-suggestion"]')?.click()
    await type('name', 'api')
    await submit()

    expect(wrapper.emitted('submit')?.[0]?.[0]).toMatchObject({ path: '~/group/api', parentId: 'group' })
  })

  it('shows the server error', async () => {
    await mountSuspended(ProjectFormDialog, { props: { ...baseProps, error: 'Path does not exist' } })

    expect(document.body.querySelector('[role="alert"]')?.textContent).toBe('Path does not exist')
  })
})
