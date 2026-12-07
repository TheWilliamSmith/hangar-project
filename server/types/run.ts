import type { OpenResult } from '../../shared/types/launch'

export interface RunDetector {
  detect(path: string): Promise<string[]>
}

export interface TabConfig {
  name: string
  directory: string
  commands: string[]
}

export interface TabConfigWriter {
  write(stem: string, content: string): Promise<void>
}

export interface RunService {
  run(id: string, target?: string): Promise<OpenResult>
}
