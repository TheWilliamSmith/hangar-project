import { describe, expect, it } from 'vitest'
import { parseMarkdown, plainTextDocument, safeHref } from '../../../../server/services/details/markdown'

describe('safeHref', () => {
  it('keeps web and mail links', () => {
    expect(safeHref('https://example.com/docs')).toBe('https://example.com/docs')
    expect(safeHref('http://localhost:3000')).toBe('http://localhost:3000/')
    expect(safeHref('mailto:team@example.com')).toBe('mailto:team@example.com')
  })

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox',
    'file:///etc/passwd',
    'vscode://file/etc/passwd',
    'https://user:secret@example.com',
    './docs/setup.md',
    '#install',
    '//example.com',
  ])('drops %s', (url) => {
    expect(safeHref(url)).toBeNull()
  })
})

describe('parseMarkdown', () => {
  it('keeps the common Markdown blocks', () => {
    const { blocks, truncated } = parseMarkdown([
      '# Hangar',
      '',
      'A **local** _launcher_ with `pnpm dev` and ~~old~~ text.',
      '',
      '> Read-only',
      '',
      '1. one',
      '2. two',
      '',
      '- [x] done',
      '- [ ] todo',
      '',
      '```ts',
      'const a = 1',
      '```',
      '',
      '---',
    ].join('\n'))

    expect(truncated).toBe(false)
    expect(blocks.map(block => block.type)).toEqual(['heading', 'paragraph', 'quote', 'list', 'list', 'code', 'rule'])
    expect(blocks[1]).toEqual({
      type: 'paragraph',
      children: [
        { type: 'text', value: 'A ' },
        { type: 'strong', children: [{ type: 'text', value: 'local' }] },
        { type: 'text', value: ' ' },
        { type: 'emphasis', children: [{ type: 'text', value: 'launcher' }] },
        { type: 'text', value: ' with ' },
        { type: 'code', value: 'pnpm dev' },
        { type: 'text', value: ' and ' },
        { type: 'delete', children: [{ type: 'text', value: 'old' }] },
        { type: 'text', value: ' text.' },
      ],
    })
    expect(blocks[3]).toMatchObject({ type: 'list', ordered: true, start: 1 })
    expect(blocks[4]).toMatchObject({ type: 'list', ordered: false, items: [{ checked: true }, { checked: false }] })
    expect(blocks[5]).toEqual({ type: 'code', lang: 'ts', value: 'const a = 1' })
  })

  it('reads GitHub tables with their alignment', () => {
    const { blocks } = parseMarkdown('| Name | Port |\n|:-----|-----:|\n| app | `3000` |')

    expect(blocks).toEqual([{
      type: 'table',
      align: ['left', 'right'],
      rows: [
        [[{ type: 'text', value: 'Name' }], [{ type: 'text', value: 'Port' }]],
        [[{ type: 'text', value: 'app' }], [{ type: 'code', value: '3000' }]],
      ],
    }])
  })

  it('drops raw HTML so nothing can run in the page', () => {
    const { blocks } = parseMarkdown('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\nText <b onclick="x()">bold</b>')

    expect(JSON.stringify(blocks)).not.toMatch(/<script|onerror|onclick|<img|<b/)
    expect(blocks).toEqual([{ type: 'paragraph', children: [{ type: 'text', value: 'Text ' }, { type: 'text', value: 'bold' }] }])
  })

  it('keeps only safe link targets and resolves reference links', () => {
    const { blocks } = parseMarkdown('[a](javascript:alert(1)) [b](./docs.md) [c][site]\n\n[site]: https://example.com')

    expect(blocks[0]).toEqual({
      type: 'paragraph',
      children: [
        { type: 'link', href: null, children: [{ type: 'text', value: 'a' }] },
        { type: 'text', value: ' ' },
        { type: 'link', href: null, children: [{ type: 'text', value: 'b' }] },
        { type: 'text', value: ' ' },
        { type: 'link', href: 'https://example.com/', children: [{ type: 'text', value: 'c' }] },
      ],
    })
  })

  it('never loads images and keeps only their alt text', () => {
    const { blocks } = parseMarkdown('[![build](https://img.shields.io/badge.svg)](https://ci.example.com)')

    expect(blocks).toEqual([{
      type: 'paragraph',
      children: [{ type: 'link', href: 'https://ci.example.com/', children: [{ type: 'image', alt: 'build' }] }],
    }])
    expect(JSON.stringify(blocks)).not.toContain('shields.io')
  })

  it('drops an unsafe code language', () => {
    const { blocks } = parseMarkdown('```js" onmouseover="x\ncode\n```')

    expect(blocks).toEqual([{ type: 'code', lang: null, value: 'code' }])
  })

  it('stops at the node budget and flags the document as truncated', () => {
    const { blocks, truncated } = parseMarkdown(Array.from({ length: 8000 }, (_, index) => `line ${index}`).join('\n\n'))

    expect(truncated).toBe(true)
    expect(blocks.length).toBeLessThan(8000)
  })

  it('stops at the nesting limit', () => {
    const { truncated } = parseMarkdown(`${'>'.repeat(30)} deep`)

    expect(truncated).toBe(true)
  })
})

describe('plainTextDocument', () => {
  it('shows a non Markdown README as preformatted text', () => {
    expect(plainTextDocument('Hello\n  world')).toEqual({ blocks: [{ type: 'code', lang: null, value: 'Hello\n  world' }], truncated: false })
  })
})
