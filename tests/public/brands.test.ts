import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('brand assets', () => {
  it('ships the official VS Code icon as a static SVG without scripts or external links', async () => {
    const svg = await readFile(join(process.cwd(), 'public', 'brands', 'vscode.svg'), 'utf8')

    expect(svg.startsWith('<svg')).toBe(true)
    expect(svg).toContain('viewBox="0 0 100 100"')
    expect(svg).not.toMatch(/<script|\son\w+=|href="(?!#)/i)
  })
})
