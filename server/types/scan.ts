import type { ImportProjectsInput } from '../../shared/schemas/scan'
import type { ImportResult, ScanResult } from '../../shared/types/scan'

export interface ScannerOptions {
  maxDepth: number
  maxDirectories: number
}

export interface ProjectScanner {
  scan(): Promise<ScanResult>
}

export interface ScanService {
  scan(): Promise<ScanResult>
  import(input: ImportProjectsInput): Promise<ImportResult>
}
