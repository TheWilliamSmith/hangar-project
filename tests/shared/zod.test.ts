import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { z } from '../../shared/schemas/zod'

const SOURCE_ROOTS = ['app', 'server', 'shared']
const CONFIGURED_MODULE = join('shared', 'schemas', 'zod.ts')
const RUNTIME_ZOD_IMPORT = /^import (?!type\b)[^\n]* from 'zod'/m

async function sourceFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(entries.map((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      return entry.name === 'generated' ? [] : sourceFiles(path)
    }
    return /\.(ts|vue)$/.test(entry.name) ? [path] : []
  }))
  return nested.flat()
}

describe('zod setup', () => {
  it('runs without eval, which the content security policy forbids', () => {
    expect(z.config().jitless).toBe(true)
  })

  it('is the only module importing zod at runtime', async () => {
    const files = (await Promise.all(SOURCE_ROOTS.map(sourceFiles))).flat()
    const offenders: string[] = []
    for (const file of files) {
      if (file !== CONFIGURED_MODULE && RUNTIME_ZOD_IMPORT.test(await readFile(file, 'utf8'))) {
        offenders.push(file)
      }
    }

    expect(offenders).toEqual([])
  })
})
