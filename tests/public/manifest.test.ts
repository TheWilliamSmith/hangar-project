import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

interface ManifestIcon {
  src: string
  sizes: string
  type: string
  purpose: string
}

const PUBLIC_DIR = join(process.cwd(), 'public')

async function readManifest(): Promise<Record<string, unknown> & { icons: ManifestIcon[] }> {
  return JSON.parse(await readFile(join(PUBLIC_DIR, 'manifest.webmanifest'), 'utf8'))
}

async function pngSize(path: string): Promise<string> {
  const buffer = await readFile(join(PUBLIC_DIR, path))
  expect(buffer.subarray(1, 4).toString('ascii')).toBe('PNG')
  return `${buffer.readUInt32BE(16)}x${buffer.readUInt32BE(20)}`
}

describe('web app manifest', () => {
  it('declares a standalone app rooted at /', async () => {
    expect(await readManifest()).toMatchObject({
      id: '/',
      name: 'Hangar',
      short_name: 'Hangar',
      start_url: '/',
      scope: '/',
      display: 'standalone',
    })
  })

  it('provides the icons Chrome needs to install the app', async () => {
    const { icons } = await readManifest()
    const png = icons.filter(icon => icon.type === 'image/png')

    expect(png.filter(icon => icon.purpose === 'any').map(icon => icon.sizes)).toEqual(['192x192', '512x512'])
    expect(png.some(icon => icon.purpose === 'maskable' && icon.sizes === '512x512')).toBe(true)
  })

  it('points to PNG files whose size matches the manifest', async () => {
    const { icons } = await readManifest()

    for (const icon of icons.filter(item => item.type === 'image/png')) {
      await expect(pngSize(icon.src)).resolves.toBe(icon.sizes)
    }
  })

  it('points to an existing SVG icon', async () => {
    const { icons } = await readManifest()
    const svg = icons.find(icon => icon.type === 'image/svg+xml')

    expect(await readFile(join(PUBLIC_DIR, svg?.src ?? ''), 'utf8')).toContain('<svg')
  })

  it('ships a 180px Apple touch icon', async () => {
    await expect(pngSize('/icons/apple-touch-icon.png')).resolves.toBe('180x180')
  })
})
