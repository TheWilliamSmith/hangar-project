import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import type { ProjectReadme } from '../../../shared/types/readme'
import type { ReadmeReader } from '../../types/details'
import { readFileHead } from '../filesystem/safe-files'
import { parseMarkdown, plainTextDocument } from './markdown'

const README_MAX_BYTES = 256 * 1024
const README_PATTERN = /^readme(?:\.(md|markdown|mdown|mkd|txt|rst))?$/i
const MARKDOWN_EXTENSIONS = new Set(['md', 'markdown', 'mdown', 'mkd'])

function rank(name: string): number {
  const extension = README_PATTERN.exec(name)?.[1]?.toLowerCase()
  if (extension && MARKDOWN_EXTENSIONS.has(extension)) {
    return 0
  }
  return extension ? 2 : 1
}

export function pickReadme(names: string[]): string | null {
  return names
    .filter(name => README_PATTERN.test(name))
    .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))[0] ?? null
}

export function createReadmeReader(): ReadmeReader {
  return {
    async read(path: string): Promise<ProjectReadme | null> {
      const entries = await readdir(path, { withFileTypes: true }).catch(() => [])
      const file = pickReadme(entries.filter(entry => entry.isFile()).map(entry => entry.name))
      if (!file) {
        return null
      }
      const head = await readFileHead(join(path, file), README_MAX_BYTES)
      if (!head) {
        return null
      }
      const document = rank(file) === 0 ? parseMarkdown(head.content) : plainTextDocument(head.content)
      return { file, blocks: document.blocks, truncated: head.truncated || document.truncated }
    },
  }
}
