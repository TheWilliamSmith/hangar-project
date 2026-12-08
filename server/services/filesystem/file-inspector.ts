import type { Dirent } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { PROJECT_FILES, type ProjectFile } from '../../../shared/types/details'
import type { FileInspector } from '../../types/details'
import { realSubdirectory } from './safe-files'

interface FileRule {
  files?: RegExp
  directories?: RegExp
  nested?: string[]
}

const TEST_CONFIG = /^(?:vitest|jest|playwright|cypress)\.config\.(?:js|cjs|mjs|ts|cts|mts|json)$/

const RULES: Record<ProjectFile, FileRule> = {
  'readme': { files: /^readme(?:\.\w+)?$/i },
  'license': { files: /^(?:license|licence|copying)(?:\.\w+)?$/i },
  'changelog': { files: /^(?:changelog|changes|history)(?:\.\w+)?$/i },
  'contributing': { files: /^contributing(?:\.\w+)?$/i },
  'env-example': { files: /^\.env\.(?:example|sample|dist|template)$/ },
  'editorconfig': { files: /^\.editorconfig$/ },
  'makefile': { files: /^(?:Makefile|makefile|GNUmakefile)$/ },
  'task-runner': { files: /^(?:Taskfile\.ya?ml|[Jj]ustfile|\.justfile)$/ },
  'tests': { files: TEST_CONFIG, directories: /^(?:tests?|__tests__|spec|e2e)$/ },
  'github-actions': { nested: ['.github', 'workflows'] },
  'gitlab-ci': { files: /^\.gitlab-ci\.ya?ml$/ },
}

function matches(rule: FileRule, entries: Dirent[]): boolean {
  return entries.some(entry =>
    (entry.isFile() && rule.files?.test(entry.name))
    || (entry.isDirectory() && rule.directories?.test(entry.name)),
  )
}

export function createFileInspector(): FileInspector {
  return {
    async inspect(path: string): Promise<ProjectFile[]> {
      const entries = await readdir(path, { withFileTypes: true }).catch(() => [])
      const found = await Promise.all(PROJECT_FILES.map(async (file) => {
        const rule = RULES[file]
        return rule.nested ? (await realSubdirectory(path, ...rule.nested)) !== null : matches(rule, entries)
      }))
      return PROJECT_FILES.filter((_, index) => found[index])
    },
  }
}
