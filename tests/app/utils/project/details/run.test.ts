import { describe, expect, it } from 'vitest'
import { checkRunCommands, makeCommand, runDraft, withoutRunCommand, withRunCommand } from '../../../../../app/utils/project/details/run'
import { plannedRunCommands } from '../../../../../shared/utils/run'

describe('plannedRunCommands', () => {
  it('prefers the saved commands, else the first detected one', () => {
    expect(plannedRunCommands(['make up'], ['pnpm dev'])).toEqual(['make up'])
    expect(plannedRunCommands([], ['pnpm dev', 'docker compose up'])).toEqual(['pnpm dev'])
    expect(plannedRunCommands([], [])).toEqual([])
  })
})

describe('runDraft', () => {
  it('starts from the saved or planned commands, or one empty field', () => {
    expect(runDraft(['make up'], ['pnpm dev'])).toEqual(['make up'])
    expect(runDraft([], ['pnpm dev'])).toEqual(['pnpm dev'])
    expect(runDraft([], [])).toEqual([''])
  })
})

describe('withRunCommand', () => {
  it('adds a suggestion in place of empty fields, once, up to four', () => {
    expect(withRunCommand(['pnpm dev', ''], 'docker compose up')).toEqual(['pnpm dev', 'docker compose up'])
    expect(withRunCommand(['pnpm dev'], 'pnpm dev')).toEqual(['pnpm dev'])
    expect(withRunCommand(['a', 'b', 'c', 'd'], 'e')).toEqual(['a', 'b', 'c', 'd'])
  })
})

describe('withoutRunCommand', () => {
  it('removes a field and keeps one to type in', () => {
    expect(withoutRunCommand(['a', 'b'], 0)).toEqual(['b'])
    expect(withoutRunCommand(['a'], 0)).toEqual([''])
  })
})

describe('checkRunCommands', () => {
  it('keeps the valid commands and reports errors per field', () => {
    const result = checkRunCommands([' pnpm dev ', '', 'echo {{x}}'])

    expect(result.commands).toEqual(['pnpm dev'])
    expect(result.errors).toEqual([null, null, expect.stringContaining('{{')])
  })
})

describe('makeCommand', () => {
  it('builds the make command of a target', () => {
    expect(makeCommand('up')).toBe('make up')
  })
})
