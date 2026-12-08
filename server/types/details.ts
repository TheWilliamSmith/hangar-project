import type { PackageManifest, ProjectDetails, ProjectFile } from '../../shared/types/details'
import type { ProjectMakefile } from '../../shared/types/makefile'
import type { NodeVersionHint } from '../../shared/types/node-version'
import type { ProjectReadme } from '../../shared/types/readme'

export interface ManifestReader {
  read(path: string): Promise<PackageManifest | null>
}

export interface MakefileReader {
  read(path: string): Promise<ProjectMakefile | null>
}

export interface ReadmeReader {
  read(path: string): Promise<ProjectReadme | null>
}

export interface NodeVersionReader {
  read(path: string): Promise<NodeVersionHint[]>
}

export interface FileInspector {
  inspect(path: string): Promise<ProjectFile[]>
}

export interface DetailsService {
  get(id: string): Promise<ProjectDetails>
}
