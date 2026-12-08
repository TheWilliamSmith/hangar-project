import { describe, expect, it } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { LINK_ICON_GROUPS, LinkIconView, linkIconComponent, linkIconLabel, matchesIcon } from '../../../../../app/utils/project/details/link-icons'
import { LINK_ICONS, type LinkIcon } from '../../../../../shared/types/links'

function render(icon: LinkIcon): Promise<string> {
  return renderToString(createSSRApp({ render: () => h(LinkIconView, { icon, size: 18 }) }))
}

describe('link icons', () => {
  it('splits every icon into tools and general groups', () => {
    const grouped = LINK_ICON_GROUPS.flatMap(group => [...group.icons])

    expect(grouped.sort()).toEqual([...LINK_ICONS].sort())
    expect(LINK_ICON_GROUPS.map(group => group.icons.length).every(count => count >= 50)).toBe(true)
  })

  it('names tools after their brand and general icons in plain words', () => {
    expect(linkIconLabel('linear')).toBe('Linear')
    expect(linkIconLabel('googleanalytics')).toBe('Google Analytics')
    expect(linkIconLabel('flask')).toBe('Staging')
    expect(linkIconLabel('chart-line')).toBe('Chart line')
    expect(LINK_ICONS.every(icon => linkIconLabel(icon).length > 0)).toBe(true)
  })

  it('searches by id and by label', () => {
    expect(matchesIcon('figma', 'FIG')).toBe(true)
    expect(matchesIcon('rocket', 'production')).toBe(true)
    expect(matchesIcon('figma', 'linear')).toBe(false)
    expect(matchesIcon('figma', '  ')).toBe(true)
  })

  it('renders brand icons as inline SVG paths and general icons with lucide', async () => {
    const brand = await render('linear')
    const general = await render('rocket')

    expect(brand).toContain('data-icon="linear"')
    expect(brand).toContain('width="18"')
    expect(brand).toMatch(/<path d="M/)
    expect(general).toContain('data-icon="rocket"')
    expect(general).toContain('lucide')
  })

  it('returns one stable component per icon for menus', () => {
    expect(linkIconComponent('figma')).toBe(linkIconComponent('figma'))
    expect(linkIconComponent('figma')).not.toBe(linkIconComponent('linear'))
  })
})
