import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import ProjectFormDialog from '../../../../../app/components/project/dialogs/ProjectFormDialog.vue'
import { project } from '../../../fixtures'

const baseProps = { open: true, project: null, groups: [], pending: false, error: null }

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
      props: { ...baseProps, groups: [{ id: 'group', label: 'group' }] },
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

  it('prefills the form when editing', async () => {
    const editing = project({ id: 'api', name: 'api', path: '/Users/dev/group/api', parentId: 'group', tags: ['nuxt'], pinned: true })
    await mountSuspended(ProjectFormDialog, {
      props: { ...baseProps, project: editing, groups: [{ id: 'group', label: 'group' }, { id: 'web', label: '\u00A0\u00A0\u00A0web' }] },
    })

    expect(field('name').value).toBe('api')
    expect(field('tags').value).toBe('nuxt')
    expect(field('parentId').value).toBe('group')
    expect([...field('parentId').querySelectorAll('option')].map(option => option.value)).toEqual(['', 'group', 'web'])
    expect(document.body.textContent).toContain('Save changes')
  })

  it('shows the server error', async () => {
    await mountSuspended(ProjectFormDialog, { props: { ...baseProps, error: 'Path does not exist' } })

    expect(document.body.querySelector('[role="alert"]')?.textContent).toBe('Path does not exist')
  })
})
