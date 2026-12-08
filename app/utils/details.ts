import type { PackageManifest, ProjectFile } from '../../shared/types/details'
import type { NodeVersionHint, NodeVersionSource } from '../../shared/types/node-version'

export const FILE_LABELS: Record<ProjectFile, string> = {
  'readme': 'README',
  'license': 'License',
  'changelog': 'Changelog',
  'contributing': 'Contributing guide',
  'env-example': 'Env example',
  'editorconfig': 'EditorConfig',
  'makefile': 'Makefile',
  'task-runner': 'Task runner',
  'tests': 'Tests',
  'github-actions': 'GitHub Actions',
  'gitlab-ci': 'GitLab CI',
}

export function counted(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

export function packageTitle(manifest: PackageManifest): string | null {
  if (!manifest.name) {
    return manifest.version
  }
  return manifest.version ? `${manifest.name}@${manifest.version}` : manifest.name
}

export function dependencySummary(manifest: PackageManifest): string {
  return `${counted(manifest.dependencies, 'dependency', 'dependencies')} · ${counted(manifest.devDependencies, 'dev dependency', 'dev dependencies')}`
}

export const NODE_SOURCE_LABELS: Record<NodeVersionSource, string> = {
  '.nvmrc': '.nvmrc',
  '.node-version': '.node-version',
  '.tool-versions': '.tool-versions',
  'volta': 'package.json volta',
  'engines': 'package.json engines',
}

const NUMERIC_VERSION = /^v?(\d+(?:\.\d+){0,2})$/i

function compatible(first: string, second: string): boolean {
  const [short, long] = first.length <= second.length ? [first, second] : [second, first]
  return long === short || long.startsWith(`${short}.`)
}

export function nodeVersionConflict(hints: NodeVersionHint[]): boolean {
  const pinned = hints
    .filter(hint => hint.source !== 'engines')
    .map(hint => NUMERIC_VERSION.exec(hint.version)?.[1])
    .filter((version): version is string => version !== undefined)
  return pinned.some((version, index) => pinned.slice(index + 1).some(other => !compatible(version, other)))
}
