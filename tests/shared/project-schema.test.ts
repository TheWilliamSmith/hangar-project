import { describe, expect, it } from 'vitest'
import { createProjectSchema, updateProjectSchema } from '../../shared/schemas/project'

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

  it.each([
    ['an empty name', { name: ' ', path: '/dev/hangar' }],
    ['a relative path', { name: 'hangar', path: 'dev/hangar' }],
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
})
