import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createMakefileReader, parseMakefile } from '../../../../server/services/details/makefile-reader'

const MAKEFILE = [
  'SHELL := /bin/bash',
  'IMAGE ?= hangar',
  '',
  '.PHONY: up down test',
  '',
  '# Start the whole stack',
  'up:',
  '\tdocker compose up --build -d',
  '',
  '\t@echo "ready"',
  '',
  'down: ## Stop the stack',
  '\tdocker compose down',
  '',
  'test lint: install',
  '\tpnpm vitest run \\',
  '\t  --coverage',
  '',
  'install: ; pnpm install',
  '',
  'build: IMAGE = hangar-dev',
  '%.o: %.c',
  '\tcc -c $<',
  '$(BIN): main.go',
  '\tgo build',
  'define HELP',
  'fake: target',
  'endef',
  'up:',
  '\techo duplicate',
].join('\n')

describe('parseMakefile', () => {
  const targets = parseMakefile(MAKEFILE)

  it('lists the targets in file order without special, pattern or variable rules', () => {
    expect(targets.map(target => target.name)).toEqual(['up', 'down', 'test', 'lint', 'install'])
  })

  it('reads the description from the comment above or after ##', () => {
    expect(targets.find(target => target.name === 'up')?.description).toBe('Start the whole stack')
    expect(targets.find(target => target.name === 'down')?.description).toBe('Stop the stack')
    expect(targets.find(target => target.name === 'test')?.description).toBeNull()
  })

  it('reads the recipe, across blank lines and continuations, and inline recipes', () => {
    expect(targets.find(target => target.name === 'up')?.recipe).toEqual(['docker compose up --build -d', '@echo "ready"'])
    expect(targets.find(target => target.name === 'lint')?.recipe).toEqual(['pnpm vitest run --coverage'])
    expect(targets.find(target => target.name === 'install')?.recipe).toEqual(['pnpm install'])
  })

  it('caps long recipes', () => {
    const long = parseMakefile(['all:', ...Array.from({ length: 20 }, (_, index) => `\techo ${index}`)].join('\n'))

    expect(long[0]?.recipe).toHaveLength(12)
  })

  it('handles Windows line endings', () => {
    expect(parseMakefile('up:\r\n\tdocker compose up\r\n')).toEqual([{ name: 'up', description: null, recipe: ['docker compose up'] }])
  })
})

describe('createMakefileReader', () => {
  let base: string
  const read = (path: string) => createMakefileReader().read(path)

  beforeAll(async () => {
    base = await realpath(await mkdtemp(join(tmpdir(), 'hangar-make-')))
  })

  afterAll(async () => {
    await rm(base, { recursive: true, force: true })
  })

  it('reads the Makefile of a folder', async () => {
    const dir = join(base, 'app')
    await mkdir(dir)
    await writeFile(join(dir, 'Makefile'), 'up:\n\tdocker compose up\n')

    await expect(read(dir)).resolves.toEqual({
      file: 'Makefile',
      targets: [{ name: 'up', description: null, recipe: ['docker compose up'] }],
      truncated: false,
    })
  })

  it('keeps at most 80 targets', async () => {
    const dir = join(base, 'many')
    await mkdir(dir)
    await writeFile(join(dir, 'Makefile'), Array.from({ length: 90 }, (_, index) => `t${index}:`).join('\n'))

    const makefile = await read(dir)

    expect(makefile?.targets).toHaveLength(80)
    expect(makefile?.truncated).toBe(true)
  })

  it('ignores a folder without Makefile and a symlinked one', async () => {
    const plain = join(base, 'plain')
    await mkdir(plain)
    const linked = join(base, 'linked')
    await mkdir(linked)
    await symlink(join(base, 'app', 'Makefile'), join(linked, 'Makefile'))

    await expect(read(plain)).resolves.toBeNull()
    await expect(read(linked)).resolves.toBeNull()
  })
})
