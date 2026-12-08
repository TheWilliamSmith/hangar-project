import { readdir } from 'node:fs/promises'
import type { PackageManifest } from '../../../shared/types/details'
import type { ManifestReader } from '../../types/details'
import type { RunDetector } from '../../types/run'

type PackageManager = 'pnpm' | 'yarn' | 'bun' | 'npm'

const PACKAGE_MANAGERS: PackageManager[] = ['pnpm', 'yarn', 'bun', 'npm']

const LOCKFILES: Record<string, PackageManager> = {
  'pnpm-lock.yaml': 'pnpm',
  'yarn.lock': 'yarn',
  'bun.lock': 'bun',
  'bun.lockb': 'bun',
  'package-lock.json': 'npm',
}

const RUN_SCRIPTS = ['dev', 'start']

const COMPOSE_FILE = /^(?:docker-)?compose\.ya?ml$/

function isPackageManager(value: string | undefined): value is PackageManager {
  return PACKAGE_MANAGERS.some(manager => manager === value)
}

function packageManagerOf(manifest: PackageManifest, files: string[]): PackageManager {
  const declared = manifest.packageManager?.split('@')[0]
  if (isPackageManager(declared)) {
    return declared
  }
  return files.map(file => LOCKFILES[file]).find(isPackageManager) ?? 'npm'
}

function scriptCommand(manager: PackageManager, script: string): string {
  if (manager === 'npm') {
    return script === 'start' ? 'npm start' : `npm run ${script}`
  }
  return manager === 'bun' ? `bun run ${script}` : `${manager} ${script}`
}

export function suggestRunCommands(manifest: PackageManifest | null, files: string[]): string[] {
  const script = RUN_SCRIPTS.find(name => manifest?.scripts.some(entry => entry.name === name))
  return [
    ...(manifest && script ? [scriptCommand(packageManagerOf(manifest, files), script)] : []),
    ...(files.some(file => COMPOSE_FILE.test(file)) ? ['docker compose up'] : []),
  ]
}

export function createRunDetector(manifests: ManifestReader): RunDetector {
  return {
    async detect(path: string): Promise<string[]> {
      const [manifest, entries] = await Promise.all([
        manifests.read(path),
        readdir(path, { withFileTypes: true }).catch(() => []),
      ])
      return suggestRunCommands(manifest, entries.filter(entry => entry.isFile()).map(entry => entry.name))
    },
  }
}
