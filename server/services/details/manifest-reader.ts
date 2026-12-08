import { join } from 'node:path'
import { isWebUrl } from '../../../shared/schemas/links'
import { z } from '../../../shared/schemas/zod'
import type { PackageManifest, PackageScript } from '../../../shared/types/details'
import type { ManifestReader } from '../../types/details'
import { readRegularFile } from '../filesystem/safe-files'

const MANIFEST_MAX_BYTES = 256 * 1024
const TEXT_MAX_LENGTH = 200
const SCRIPT_NAME_MAX_LENGTH = 60
const SCRIPT_COMMAND_MAX_LENGTH = 160
const SCRIPT_LIMIT = 40

const text = z.string().transform(value => value.trim().slice(0, TEXT_MAX_LENGTH) || null).nullable().catch(null)
const toWebUrl = z.string().trim().transform(value => (isWebUrl(value) ? new URL(value).href : null))
const webUrl = toWebUrl.nullable().catch(null)
const record = z.record(z.string(), z.unknown()).catch({})

const manifestSchema = z.object({
  name: text,
  version: text,
  description: text,
  packageManager: text,
  engines: z.object({ node: text }).catch({ node: null }),
  volta: z.object({ node: text }).catch({ node: null }),
  homepage: webUrl,
  bugs: z.union([z.string(), z.object({ url: z.string() }).transform(bugs => bugs.url)]).pipe(toWebUrl).catch(null),
  scripts: record,
  dependencies: record,
  devDependencies: record,
})

function toScripts(scripts: Record<string, unknown>): PackageScript[] {
  return Object.entries(scripts)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
    .slice(0, SCRIPT_LIMIT)
    .map(([name, command]) => ({ name: name.slice(0, SCRIPT_NAME_MAX_LENGTH), command: command.slice(0, SCRIPT_COMMAND_MAX_LENGTH) }))
}

function parse(content: string): unknown {
  try {
    return JSON.parse(content)
  }
  catch {
    return null
  }
}

export function createManifestReader(): ManifestReader {
  return {
    async read(path: string): Promise<PackageManifest | null> {
      const content = await readRegularFile(join(path, 'package.json'), MANIFEST_MAX_BYTES)
      const result = content ? manifestSchema.safeParse(parse(content)) : null
      if (!result?.success) {
        return null
      }
      const manifest = result.data
      return {
        name: manifest.name,
        version: manifest.version,
        description: manifest.description,
        packageManager: manifest.packageManager,
        node: manifest.engines.node,
        volta: manifest.volta.node,
        homepage: manifest.homepage ?? null,
        bugs: manifest.bugs ?? null,
        scripts: toScripts(manifest.scripts),
        dependencies: Object.keys(manifest.dependencies).length,
        devDependencies: Object.keys(manifest.devDependencies).length,
      }
    },
  }
}
