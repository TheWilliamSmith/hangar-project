import type { Dirent } from 'node:fs'
import { readdir, realpath } from 'node:fs/promises'
import { basename, join } from 'node:path'
import type { ProjectMarker, ScanNode, ScanResult } from '../../../shared/types/scan'
import { DomainError } from '../../errors/domain-error'
import type { ProjectScanner, ScannerOptions } from '../../types/scan'

const IGNORED_DIRECTORIES = new Set([
  'node_modules',
  'vendor',
  'dist',
  'build',
  'out',
  'target',
  'coverage',
  'venv',
  '__pycache__',
  'Pods',
  'Library',
  'Applications',
  'Movies',
  'Music',
  'Pictures',
])

export const DEFAULT_SCANNER_OPTIONS: ScannerOptions = {
  maxDepth: 4,
  maxDirectories: 5000,
}

function detectMarkers(entries: Dirent[]): ProjectMarker[] {
  const markers: ProjectMarker[] = []
  if (entries.some(entry => entry.name === '.git' && (entry.isDirectory() || entry.isFile()))) {
    markers.push('git')
  }
  if (entries.some(entry => entry.name === 'package.json' && entry.isFile())) {
    markers.push('node')
  }
  return markers
}

function isScannable(entry: Dirent): boolean {
  return entry.isDirectory() && !entry.name.startsWith('.') && !IGNORED_DIRECTORIES.has(entry.name)
}

export function createProjectScanner(projectsRoot: string, options: ScannerOptions = DEFAULT_SCANNER_OPTIONS): ProjectScanner {
  return {
    async scan(): Promise<ScanResult> {
      const root = projectsRoot ? await realpath(projectsRoot).catch(() => null) : null
      if (!root) {
        throw new DomainError('invalid_path', 'Projects root is not available')
      }

      let visited = 0
      let truncated = false

      async function walk(directory: string, depth: number): Promise<ScanNode[]> {
        if (visited >= options.maxDirectories) {
          truncated = true
          return []
        }
        visited += 1
        const entries = await readdir(directory, { withFileTypes: true }).catch(() => [])
        const markers = depth === 0 ? [] : detectMarkers(entries)
        const children: ScanNode[] = []
        if (markers.length === 0 && depth < options.maxDepth) {
          for (const entry of entries.filter(isScannable).sort((a, b) => a.name.localeCompare(b.name))) {
            children.push(...(await walk(join(directory, entry.name), depth + 1)))
          }
        }
        if (depth === 0) {
          return children
        }
        if (markers.length > 0 || children.length >= 2) {
          return [{ name: basename(directory), path: directory, markers, existingId: null, children }]
        }
        return children
      }

      const nodes = await walk(root, 0)
      return { root, nodes, truncated }
    },
  }
}
