import { describe, expect, it } from 'vitest'
import { comparableUrl, isWebUrl, projectLinkSchema, projectLinksSchema } from '../../shared/schemas/links'
import { LINK_ICONS, MAX_LINKS } from '../../shared/types/links'

const link = { label: 'Staging', url: 'https://staging.example.com', icon: 'flask' }

describe('projectLinkSchema', () => {
  it('trims the label and normalizes the URL', () => {
    expect(projectLinkSchema.parse({ label: ' Local ', url: ' http://localhost:3000 ', icon: 'laptop' })).toEqual({
      label: 'Local',
      url: 'http://localhost:3000/',
      icon: 'laptop',
    })
    expect(projectLinkSchema.parse({ ...link, url: 'https://www.figma.com/design/abc?node-id=1-2', icon: 'figma' }).url).toBe(
      'https://www.figma.com/design/abc?node-id=1-2',
    )
  })

  it.each([
    ['a javascript URL', { ...link, url: 'javascript:alert(1)' }],
    ['a data URL', { ...link, url: 'data:text/html,<script>alert(1)</script>' }],
    ['a file URL', { ...link, url: 'file:///etc/passwd' }],
    ['a custom scheme', { ...link, url: 'vscode://file/etc' }],
    ['a URL without scheme', { ...link, url: 'localhost:3000' }],
    ['a URL with credentials', { ...link, url: 'https://user:secret@staging.example.com' }],
    ['a too long URL', { ...link, url: `https://example.com/${'a'.repeat(2048)}` }],
    ['an empty label', { ...link, label: '  ' }],
    ['a too long label', { ...link, label: 'a'.repeat(61) }],
    ['an unknown icon', { ...link, icon: 'skull' }],
  ])('rejects %s', (_, input) => {
    expect(projectLinkSchema.safeParse(input).success).toBe(false)
  })
})

describe('projectLinksSchema', () => {
  it('keeps the order and allows duplicates of the same icon', () => {
    const links = [link, { ...link, label: 'Staging EU', url: 'https://eu.staging.example.com/' }]

    expect(projectLinksSchema.parse(links).map(item => item.label)).toEqual(['Staging', 'Staging EU'])
  })

  it('limits the number of links', () => {
    expect(projectLinksSchema.safeParse(Array.from({ length: MAX_LINKS }, () => link)).success).toBe(true)
    expect(projectLinksSchema.safeParse(Array.from({ length: MAX_LINKS + 1 }, () => link)).success).toBe(false)
  })

  it('offers dozens of unique icons', () => {
    expect(LINK_ICONS.length).toBeGreaterThan(150)
    expect(new Set(LINK_ICONS).size).toBe(LINK_ICONS.length)
  })

  it('compares URLs without fragment, trailing slash or case', () => {
    expect(comparableUrl('https://GitHub.com/me/app/#readme')).toBe(comparableUrl('https://github.com/me/app'))
    expect(comparableUrl('https://github.com/me/app/pulls')).not.toBe(comparableUrl('https://github.com/me/app'))
  })

  it('tells web URLs apart', () => {
    expect(isWebUrl('https://linear.app/team')).toBe(true)
    expect(isWebUrl('ftp://example.com')).toBe(false)
    expect(isWebUrl('not a url')).toBe(false)
  })
})
