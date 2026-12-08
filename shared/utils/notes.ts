export function normalizeNotes(value: string): string {
  return value.replace(/\r\n?/g, '\n').replace(/\s+$/, '')
}
