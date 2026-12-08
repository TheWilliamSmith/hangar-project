import { join } from 'node:path'
import type { PackageManifest } from '../../../shared/types/details'
import type { NodeVersionHint, NodeVersionSource } from '../../../shared/types/node-version'
import type { NodeVersionReader } from '../../types/details'
import { readRegularFile } from '../filesystem/safe-files'

const VERSION_FILE_MAX_BYTES = 4 * 1024
const VERSION_MAX_LENGTH = 60
const VERSION_TOKEN = /^(?:(?:[<>]=?|[=^~])?v?(?:\d+|[x*])(?:\.(?:\d+|[x*])){0,2}(?:-[\w.]+)?|\|\||-|lts\/[\w*-]+|node|latest|stable|lts|lts\/\*|current|system)$/i
const TOOL_VERSIONS_LINE = /^(?:nodejs|node)\s+(\S+)/

const VERSION_FILES: { source: NodeVersionSource, parse: (content: string) => string | null }[] = [
  { source: '.nvmrc', parse: firstVersionLine },
  { source: '.node-version', parse: firstVersionLine },
  { source: '.tool-versions', parse: toolVersionsNode },
]

export function cleanVersion(value: string | null | undefined): string | null {
  const version = value?.trim().replace(/\s+/g, ' ') ?? ''
  const valid = version.length > 0 && version.length <= VERSION_MAX_LENGTH && version.split(' ').every(token => VERSION_TOKEN.test(token))
  return valid ? version : null
}

function lines(content: string): string[] {
  return content.split(/\r?\n/).map(line => line.replace(/#.*$/, '').trim()).filter(Boolean)
}

export function firstVersionLine(content: string): string | null {
  return cleanVersion(lines(content)[0])
}

export function toolVersionsNode(content: string): string | null {
  for (const line of lines(content)) {
    const match = TOOL_VERSIONS_LINE.exec(line)
    if (match) {
      return cleanVersion(match[1])
    }
  }
  return null
}

export function manifestNodeHints(manifest: PackageManifest | null): NodeVersionHint[] {
  const hints: NodeVersionHint[] = []
  const volta = cleanVersion(manifest?.volta)
  const engines = cleanVersion(manifest?.node)
  if (volta) {
    hints.push({ source: 'volta', version: volta })
  }
  if (engines) {
    hints.push({ source: 'engines', version: engines })
  }
  return hints
}

export function createNodeVersionReader(): NodeVersionReader {
  return {
    async read(path: string): Promise<NodeVersionHint[]> {
      const found = await Promise.all(VERSION_FILES.map(async ({ source, parse }) => {
        const content = await readRegularFile(join(path, source), VERSION_FILE_MAX_BYTES)
        const version = content === null ? null : parse(content)
        return version ? { source, version } : null
      }))
      return found.filter(hint => hint !== null)
    },
  }
}
