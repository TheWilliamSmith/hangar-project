import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { createError, readBody } from 'h3'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ProjectNotesSection from '../../../../../app/components/project/details/ProjectNotesSection.vue'
import { project } from '../../../fixtures'

const saved: unknown[] = []
let failure: string | null = null

registerEndpoint('/api/projects', { method: 'GET', handler: () => [] })
registerEndpoint('/api/insights', { method: 'GET', handler: () => ({}) })
registerEndpoint('/api/projects/notes', {
  method: 'PATCH',
  handler: async (event) => {
    if (failure) {
      throw createError({ statusCode: 400, statusMessage: failure })
    }
    const body = await readBody(event)
    saved.push(body)
    return body
  },
})

const now = new Date('2026-12-08T12:00:00.000Z')

function mount(notes = '', notesUpdatedAt: string | null = null) {
  return mountSuspended(ProjectNotesSection, {
    props: { project: project({ id: 'notes', notes, notesUpdatedAt }), now },
  })
}

async function settle(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve))
}

describe('ProjectNotesSection', () => {
  beforeEach(() => {
    saved.length = 0
    failure = null
  })

  it('invites to write a first note', async () => {
    const wrapper = await mount()

    expect(wrapper.find('[data-testid="add-notes"]').text()).toContain('Add a note')
    expect(wrapper.find('[data-testid="edit-notes"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="notes-edited"]').exists()).toBe(false)
  })

  it('shows the notes as written with the time of the last edit', async () => {
    const wrapper = await mount('Next: fix login\n<b>not html</b>', '2026-12-08T10:00:00.000Z')

    expect(wrapper.find('[data-testid="notes-text"]').text()).toBe('Next: fix login\n<b>not html</b>')
    expect(wrapper.find('[data-testid="notes-text"] b').exists()).toBe(false)
    expect(wrapper.find('[data-testid="notes-edited"]').text()).toBe('Edited 2 hr. ago')
  })

  it('saves the edited notes', async () => {
    const wrapper = await mount('Old note')

    await wrapper.find('[data-testid="edit-notes"]').trigger('click')
    const input = wrapper.find<HTMLTextAreaElement>('[data-testid="notes-input"]')
    expect(input.element.value).toBe('Old note')
    await input.setValue('New note')
    expect(wrapper.find('[data-testid="notes-count"]').text()).toBe('8 / 20,000')
    await wrapper.find('form').trigger('submit')

    await vi.waitFor(() => expect(saved).toEqual([{ notes: 'New note' }]))
    await vi.waitFor(() => expect(wrapper.find('[data-testid="notes-input"]').exists()).toBe(false))
  })

  it('saves with the keyboard shortcut', async () => {
    const wrapper = await mount()

    await wrapper.find('[data-testid="add-notes"]').trigger('click')
    const input = wrapper.find('[data-testid="notes-input"]')
    await input.setValue('Quick note')
    await input.trigger('keydown', { key: 'Enter', metaKey: true })

    await vi.waitFor(() => expect(saved).toEqual([{ notes: 'Quick note' }]))
  })

  it('closes without saving when nothing changed, and keeps changes on escape', async () => {
    const wrapper = await mount('Same')

    await wrapper.find('[data-testid="edit-notes"]').trigger('click')
    await wrapper.find('form').trigger('submit')
    await settle()
    expect(saved).toEqual([])
    expect(wrapper.find('[data-testid="notes-input"]').exists()).toBe(false)

    await wrapper.find('[data-testid="edit-notes"]').trigger('click')
    await wrapper.find('[data-testid="notes-input"]').setValue('Changed')
    await wrapper.find('[data-testid="notes-input"]').trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('[data-testid="notes-input"]').exists()).toBe(true)
  })

  it('blocks notes over the limit and shows server errors', async () => {
    const wrapper = await mount()

    await wrapper.find('[data-testid="add-notes"]').trigger('click')
    await wrapper.find('[data-testid="notes-input"]').setValue('a'.repeat(20_001))
    expect(wrapper.find('[data-testid="save-notes"]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('[data-testid="notes-count"]').classes()).toContain('over')

    failure = 'Notes cannot contain control characters'
    await wrapper.find('[data-testid="notes-input"]').setValue('fine')
    await wrapper.find('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.find('[role="alert"]').text()).toContain('Notes cannot contain control characters'))
    expect(wrapper.find('[data-testid="notes-input"]').exists()).toBe(true)
  })
})
