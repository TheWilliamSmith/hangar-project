import { describe, expect, it } from 'vitest'
import { expandHome, homeOf, isHomeRelative } from '../../shared/utils/home'

describe('home utils', () => {
  it.each([
    ['/Users/dev/', '/Users/dev'],
    ['/home/dev/code', '/home/dev'],
    ['/Users/dev', '/Users/dev'],
    ['/srv/projects', null],
  ])('finds the home folder of %s', (path, expected) => {
    expect(homeOf(path)).toBe(expected)
  })

  it.each([
    ['~', true],
    ['~/work', true],
    ['~other/work', false],
    ['/Users/dev', false],
  ])('tells whether %s starts from the home folder: %s', (path, expected) => {
    expect(isHomeRelative(path)).toBe(expected)
  })

  it('expands ~ only when the home folder is known', () => {
    expect(expandHome('~/Work/ci-components', '/Users/dev')).toBe('/Users/dev/Work/ci-components')
    expect(expandHome('~', '/Users/dev')).toBe('/Users/dev')
    expect(expandHome('/srv/api', null)).toBe('/srv/api')
    expect(expandHome('~/api', null)).toBeNull()
  })
})
