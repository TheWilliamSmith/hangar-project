import { describe, expect, it } from 'vitest'
import { createProjectSchema, updateProjectSchema } from '../../shared/schemas/project'
import { MAX_NOTES_LENGTH } from '../../shared/types/notes'

describe('createProjectSchema', () => {
  it('applies defaults and normalizes values', () => {
    expect(createProjectSchema.parse({ name: '  hangar ', path: ' /dev/hangar ', tags: ['Nuxt', 'nuxt', 'docker'] })).toEqual({
      name: 'hangar',
      path: '/dev/hangar',
      parentId: null,
      pinned: false,
      tags: ['nuxt', 'docker'],
    })
  })

  it('accepts a path from the home folder', () => {
    expect(createProjectSchema.parse({ name: 'ci', path: '~/Work/ci-components' }).path).toBe('~/Work/ci-components')
  })

  it.each([
    ['an empty name', { name: ' ', path: '/dev/hangar' }],
    ['a relative path', { name: 'hangar', path: 'dev/hangar' }],
    ['a home path of another user', { name: 'hangar', path: '~other/hangar' }],
    ['a tag with a comma', { name: 'hangar', path: '/dev/hangar', tags: ['a,b'] }],
    ['an empty parent id', { name: 'hangar', path: '/dev/hangar', parentId: '' }],
  ])('rejects %s', (_, input) => {
    expect(createProjectSchema.safeParse(input).success).toBe(false)
  })
})

describe('updateProjectSchema', () => {
  it('keeps absent fields undefined', () => {
    expect(updateProjectSchema.parse({ pinned: true })).toEqual({ pinned: true })
  })

  it('accepts a null parent to leave a group', () => {
    expect(updateProjectSchema.parse({ parentId: null })).toEqual({ parentId: null })
  })

  it('accepts hiding a project from the changes view, but not on creation', () => {
    expect(updateProjectSchema.parse({ hideChanges: true })).toEqual({ hideChanges: true })
    expect(createProjectSchema.parse({ name: 'web', path: '/dev/web', hideChanges: true })).not.toHaveProperty('hideChanges')
  })

  it('replaces the links of a project, but not on creation', () => {
    expect(updateProjectSchema.parse({ links: [{ label: 'Staging', url: 'https://staging.example.com', icon: 'flask' }] })).toEqual({
      links: [{ label: 'Staging', url: 'https://staging.example.com/', icon: 'flask' }],
    })
    expect(updateProjectSchema.safeParse({ links: [{ label: 'x', url: 'javascript:alert(1)', icon: 'link' }] }).success).toBe(false)
    expect(createProjectSchema.parse({ name: 'web', path: '/dev/web', links: [] })).not.toHaveProperty('links')
  })

  it('accepts the archived flag on update only', () => {
    expect(updateProjectSchema.parse({ archived: true })).toEqual({ archived: true })
    expect(updateProjectSchema.safeParse({ archived: 'yes' }).success).toBe(false)
    expect(createProjectSchema.parse({ name: 'web', path: '/dev/web', archived: true })).not.toHaveProperty('archived')
  })

  it('normalizes notes and keeps their line breaks', () => {
    expect(updateProjectSchema.parse({ notes: 'Next: deploy\r\n\tthen tag  \n\n' })).toEqual({ notes: 'Next: deploy\n\tthen tag' })
    expect(updateProjectSchema.parse({ notes: '   ' })).toEqual({ notes: '' })
    expect(createProjectSchema.parse({ name: 'web', path: '/dev/web', notes: 'x' })).not.toHaveProperty('notes')
  })

  it('rejects notes that are too long or hide control characters', () => {
    expect(updateProjectSchema.safeParse({ notes: 'a'.repeat(MAX_NOTES_LENGTH) }).success).toBe(true)
    expect(updateProjectSchema.safeParse({ notes: 'a'.repeat(MAX_NOTES_LENGTH + 1) }).success).toBe(false)
    expect(updateProjectSchema.safeParse({ notes: 'safe\u0000hidden' }).success).toBe(false)
    expect(updateProjectSchema.safeParse({ notes: 'admin\u202Etxt.exe' }).success).toBe(false)
  })
})
