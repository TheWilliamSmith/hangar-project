export interface TagCount {
  tag: string
  count: number
}

export type TagOption
  = | { kind: 'tag', tag: string, count: number, picked: boolean }
    | { kind: 'create', tag: string }

export interface TagInput {
  complete: string[]
  rest: string
}
