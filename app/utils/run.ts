import { runCommandSchema } from '../../shared/schemas/run'
import { MAX_RUN_COMMANDS } from '../../shared/types/run'

export interface RunCommandCheck {
  commands: string[]
  errors: (string | null)[]
}

export function runDraft(custom: string[], planned: string[]): string[] {
  const source = custom.length ? custom : planned
  return source.length ? [...source] : ['']
}

export function withRunCommand(draft: string[], command: string): string[] {
  const filled = draft.filter(item => item.trim())
  return filled.length < MAX_RUN_COMMANDS && !filled.includes(command) ? [...filled, command] : draft
}

export function withoutRunCommand(draft: string[], index: number): string[] {
  const rest = draft.filter((_, position) => position !== index)
  return rest.length ? rest : ['']
}

export function checkRunCommands(draft: string[]): RunCommandCheck {
  const results = draft.map(item => (item.trim() ? runCommandSchema.safeParse(item) : null))
  return {
    commands: results.flatMap(result => (result?.success ? [result.data] : [])),
    errors: results.map(result => (result && !result.success ? result.error.issues[0]?.message ?? 'Invalid command' : null)),
  }
}

export function makeCommand(target: string): string {
  return `make ${target}`
}
