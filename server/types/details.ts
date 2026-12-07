import type { PackageManifest, ProjectDetails, ProjectFile } from '../../shared/types/details'

export interface ManifestReader {
  read(path: string): Promise<PackageManifest | null>
}

export interface FileInspector {
  inspect(path: string): Promise<ProjectFile[]>
}

export interface DetailsService {
  get(id: string): Promise<ProjectDetails>
}
