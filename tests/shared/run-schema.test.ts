import { describe, expect, it } from 'vitest'
import { runCommandSchema, runCommandsSchema, runProjectSchema } from '../../shared/schemas/run'

describe('runCommandSchema', () => {
  it('trims a command', () => {
    expect(runCommandSchema.parse('  pnpm dev  ')).toBe('pnpm dev')
    expect(runCommandSchema.parse('docker compose up && echo "ready"')).toBe('docker compose up && echo "ready"')
  })

  it.each([
    ['an empty command', '   '],
    ['a new line', 'pnpm dev\nrm -rf ~'],
    ['a carriage return', 'pnpm dev\rrm -rf ~'],
    ['an escape sequence', `pnpm dev${String.fromCharCode(0x1b)}[2J`],
    ['a line separator', `pnpm dev${String.fromCharCode(0x2028)}rm -rf ~`],
    ['a bidi override', `echo ${String.fromCharCode(0x202e)}gnp.exe`],
    ['a Warp parameter', 'pnpm dev --port {{port}}'],
    ['a too long command', `echo ${'a'.repeat(300)}`],
  ])('rejects %s', (_, command) => {
    expect(runCommandSchema.safeParse(command).success).toBe(false)
  })
})

describe('runCommandsSchema', () => {
  it('accepts up to four commands', () => {
    expect(runCommandsSchema.safeParse(['a', 'b', 'c', 'd']).success).toBe(true)
    expect(runCommandsSchema.safeParse(['a', 'b', 'c', 'd', 'e']).success).toBe(false)
  })
})

describe('runProjectSchema', () => {
  it('accepts no target or a plain make target', () => {
    expect(runProjectSchema.parse({})).toEqual({})
    expect(runProjectSchema.parse({ target: 'docker/up-dev.local' })).toEqual({ target: 'docker/up-dev.local' })
  })

  it.each(['', '-f /etc/passwd', 'up; rm -rf ~', 'up && ls', '$(shell id)', '.PHONY', 'a b', `a${'b'.repeat(80)}`])('rejects the target %s', (target) => {
    expect(runProjectSchema.safeParse({ target }).success).toBe(false)
  })
})
