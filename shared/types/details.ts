import type { ProjectInsight } from './insight'
import type { ProjectLink } from './links'
import type { ProjectMakefile } from './makefile'
import type { NodeVersionHint } from './node-version'
import type { ProjectReadme } from './readme'

export const PROJECT_FILES = [
  'readme',
  'license',
  'changelog',
  'contributing',
  'env-example',
  'editorconfig',
  'makefile',
  'task-runner',
  'tests',
  'github-actions',
  'gitlab-ci',
] as const

export type ProjectFile = (typeof PROJECT_FILES)[number]

export interface PackageScript {
  name: string
  command: string
}

export interface PackageManifest {
  name: string | null
  version: string | null
  description: string | null
  packageManager: string | null
  node: string | null
  volta: string | null
  homepage: string | null
  bugs: string | null
  scripts: PackageScript[]
  dependencies: number
  devDependencies: number
}

export interface GitActivity {
  message: string
  date: string
}

export interface GitDetails {
  branches: string[]
  branchCount: number
  lastActivity: GitActivity | null
}

export interface ProjectDetails {
  available: boolean
  insight: ProjectInsight
  manifest: PackageManifest | null
  git: GitDetails | null
  files: ProjectFile[]
  detectedLinks: ProjectLink[]
  runSuggestions: string[]
  makefile: ProjectMakefile | null
  readme: ProjectReadme | null
  nodeVersions: NodeVersionHint[]
}
