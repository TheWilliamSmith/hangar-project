import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import ProjectFormDialog from '../../../app/components/ProjectFormDialog.vue'
import { project } from '../fixtures'

const baseProps = { open: true, project: null, groups: [], isGroup: false, pending: false, error: null }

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
      props: { ...baseProps, groups: [project({ id: 'group', name: 'group' })] },
    })

    await type('path', '/Users/dev/group/api')
    field('path').dispatchEvent(new Event('blur'))
    await type('parentId', 'group')
    await type('tags', 'Nuxt, api')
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
    expect(document.body.textContent).toContain('Path must be absolute')
    expect(document.body.textContent).toContain('Name is required')
  })

  it('prefills the form when editing and hides the project from the groups', async () => {
    const editing = project({ id: 'api', name: 'api', path: '/Users/dev/group/api', parentId: 'group', tags: ['nuxt'], pinned: true })
    await mountSuspended(ProjectFormDialog, {
      props: { ...baseProps, project: editing, groups: [project({ id: 'group', name: 'group' }), editing] },
    })

    expect(field('name').value).toBe('api')
    expect(field('tags').value).toBe('nuxt')
    expect(field('parentId').value).toBe('group')
    expect([...field('parentId').querySelectorAll('option')].map(option => option.textContent?.trim())).toEqual(['No group', 'group'])
    expect(document.body.textContent).toContain('Save changes')
  })

  it('disables the group select for a group', async () => {
    await mountSuspended(ProjectFormDialog, { props: { ...baseProps, project: project(), isGroup: true } })

    expect(field('parentId').disabled).toBe(true)
  })

  it('shows the server error', async () => {
    await mountSuspended(ProjectFormDialog, { props: { ...baseProps, error: 'Path does not exist' } })

    expect(document.body.querySelector('[role="alert"]')?.textContent).toBe('Path does not exist')
  })
})
