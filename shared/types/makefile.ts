export interface MakeTarget {
  name: string
  description: string | null
  recipe: string[]
}

export interface ProjectMakefile {
  file: string
  targets: MakeTarget[]
  truncated: boolean
}
