import type { ConfigFile, ConfigProject, ImportConfigInput } from '../../shared/schemas/config'
import type { ConfigImportResult } from '../../shared/types/config'

export interface ConfigStep {
  project: ConfigProject
  path: string
  parentPath: string | null
  existingId: string | null
}

export interface ConfigService {
  export(): Promise<ConfigFile>
  import(input: ImportConfigInput): Promise<ConfigImportResult>
}
