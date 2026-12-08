import { describe, expect, it } from 'vitest'
import { defaultLinkLabel, linkKeys, movedLink, suggestLinkIcon, withLink, withoutLink } from '../../../../../app/utils/project/details/links'
import type { ProjectLink } from '../../../../../shared/types/links'

const local: ProjectLink = { label: 'Local', url: 'http://localhost:3000/', icon: 'laptop' }
const board: ProjectLink = { label: 'Board', url: 'https://linear.app/team/project/a', icon: 'linear' }
const mockups: ProjectLink = { label: 'Mockups', url: 'https://www.figma.com/design/abc', icon: 'figma' }

describe('link utils', () => {
  it.each([
    ['http://localhost:3000', 'laptop'],
    ['http://hangar.localhost:8088', 'laptop'],
    ['http://127.0.0.1:5173', 'laptop'],
    ['https://linear.app/team/issue/ABC-1', 'linear'],
    ['https://www.figma.com/design/abc', 'figma'],
    ['https://acme.atlassian.net/browse/X-1', 'jira'],
    ['https://my-app.vercel.app', 'vercel'],
    ['https://acme.sentry.io/issues', 'sentry'],
    ['https://staging.acme.com', 'flask'],
    ['https://api-staging.acme.com', 'flask'],
    ['https://notlinear.app', null],
    ['https://acme.com', null],
    ['javascript:alert(1)', null],
    ['linear.app', null],
  ])('suggests an icon for %s', (url, icon) => {
    expect(suggestLinkIcon(url)).toBe(icon)
  })

  it('builds a default label from the icon, or the host for generic icons', () => {
    expect(defaultLinkLabel('https://linear.app/team', 'linear')).toBe('Linear')
    expect(defaultLinkLabel('http://localhost:3000', 'laptop')).toBe('Localhost')
    expect(defaultLinkLabel('https://www.acme.com/docs', 'link')).toBe('acme.com')
    expect(defaultLinkLabel('not a url', 'globe')).toBe('')
  })

  it('adds, replaces and removes links without mutating the list', () => {
    const links = [local, board]

    expect(withLink(links, mockups, null)).toEqual([local, board, mockups])
    expect(withLink(links, mockups, 0)).toEqual([mockups, board])
    expect(withoutLink(links, 0)).toEqual([board])
    expect(links).toEqual([local, board])
  })

  it('moves a link up or down and ignores moves past the edges', () => {
    const links = [local, board, mockups]

    expect(movedLink(links, 2, -1)).toEqual([local, mockups, board])
    expect(movedLink(links, 0, 1)).toEqual([board, local, mockups])
    expect(movedLink(links, 0, -1)).toBe(links)
    expect(movedLink(links, 2, 1)).toBe(links)
  })

  it('gives each link a key that survives reordering, even for duplicate URLs', () => {
    expect(linkKeys([local, board, local])).toEqual([
      'http://localhost:3000/#0',
      'https://linear.app/team/project/a#0',
      'http://localhost:3000/#1',
    ])
    expect(linkKeys(movedLink([local, board], 0, 1))).toEqual(['https://linear.app/team/project/a#0', 'http://localhost:3000/#0'])
  })
})
