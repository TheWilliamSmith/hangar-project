const WORD_SEPARATORS = /[\s._/-]+/

function inOrder(text: string, query: string): boolean {
  let index = 0
  for (const char of text) {
    if (char === query[index]) {
      index++
    }
  }
  return index === query.length
}

export function nameScore(name: string, query: string): number | null {
  const text = name.toLowerCase()
  if (text === query) {
    return 0
  }
  if (text.startsWith(query)) {
    return 1
  }
  const words = text.split(WORD_SEPARATORS)
  if (query.split(/\s+/).every(part => words.some(word => word.startsWith(part)))) {
    return 2
  }
  if (text.includes(query)) {
    return 3
  }
  return inOrder(text, query.replace(/\s+/g, '')) ? 4 : null
}
