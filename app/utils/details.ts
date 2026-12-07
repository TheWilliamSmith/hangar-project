import type { PackageManifest, ProjectFile } from '../../shared/types/details'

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
