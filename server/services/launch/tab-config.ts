import type { TabConfig } from '../../types/run'

const ESCAPES: Record<string, string> = { '"': '\\"', '\\': '\\\\' }
const LAST_CONTROL = 0x1f
const DELETE = 0x7f

function escapeCharacter(character: string): string {
  const code = character.codePointAt(0) ?? 0
  if (code <= LAST_CONTROL || code === DELETE) {
    return `\\u${code.toString(16).padStart(4, '0')}`
  }
  return ESCAPES[character] ?? character
}

export function tomlString(value: string): string {
  return `"${[...value.toWellFormed()].map(escapeCharacter).join('')}"`
}

function tomlArray(values: string[]): string {
  return `[${values.map(tomlString).join(', ')}]`
}

function table(lines: string[]): string {
  return ['[[panes]]', ...lines].join('\n')
}

export function renderTabConfig({ name, directory, commands }: TabConfig): string {
  const ids = commands.map((_, index) => `pane_${index + 1}`)
  const split = ids.length > 1 ? [table(['id = "root"', 'split = "horizontal"', `children = ${tomlArray(ids)}`])] : []
  const panes = commands.map((command, index) => table([
    `id = ${tomlString(ids[index] ?? '')}`,
    'type = "terminal"',
    ...(directory === null ? [] : [`directory = ${tomlString(directory)}`]),
    `commands = ${tomlArray([command])}`,
    ...(index === 0 ? ['is_focused = true'] : []),
  ]))
  return `${[`name = ${tomlString(name.replace(/[{}]/g, ''))}`, ...split, ...panes].join('\n\n')}\n`
}
