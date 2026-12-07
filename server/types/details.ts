import type { PackageManifest, ProjectDetails, ProjectFile } from '../../shared/types/details'
import type { ProjectMakefile } from '../../shared/types/makefile'

export interface ManifestReader {
  read(path: string): Promise<PackageManifest | null>
}

export interface MakefileReader {
  read(path: string): Promise<ProjectMakefile | null>
}

export interface FileInspector {
  inspect(path: string): Promise<ProjectFile[]>
}

export interface DetailsService {
  get(id: string): Promise<ProjectDetails>
}
