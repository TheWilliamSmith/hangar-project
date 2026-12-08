const LAST_C0_CONTROL = 0x1f
const DELETE = 0x7f

export function isAsciiControl(character: string): boolean {
  const code = character.codePointAt(0) ?? 0
  return code <= LAST_C0_CONTROL || code === DELETE
}

export function hasAsciiControl(value: string): boolean {
  return [...value].some(isAsciiControl)
}
