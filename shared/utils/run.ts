export function plannedRunCommands(custom: string[], suggestions: string[]): string[] {
  return custom.length ? custom : suggestions.slice(0, 1)
}
