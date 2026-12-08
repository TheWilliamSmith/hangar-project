import { describe, expect, it } from 'vitest'
import { fileLimit, startPath, startRedirect } from '../../../../app/utils/settings/workspace'

describe('workspace settings utils', () => {
  it('maps each start page to its path', () => {
    expect(startPath('projects')).toBe('/')
    expect(startPath('changes')).toBe('/changes')
    expect(startPath('stats')).toBe('/stats')
  })

  it('redirects only the first load of the home page', () => {
    expect(startRedirect('/', 'changes', true)).toBe('/changes')
    expect(startRedirect('/', 'changes', false)).toBeNull()
    expect(startRedirect('/stats', 'changes', true)).toBeNull()
    expect(startRedirect('/', 'projects', true)).toBeNull()
  })

  it('turns the file limit into a count', () => {
    expect(fileLimit('four')).toBe(4)
    expect(fileLimit('eight')).toBe(8)
    expect(fileLimit('all')).toBe(Number.POSITIVE_INFINITY)
  })
})
