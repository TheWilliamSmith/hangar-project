export type ReadmeInline
  = | { type: 'text', value: string }
    | { type: 'strong' | 'emphasis' | 'delete', children: ReadmeInline[] }
    | { type: 'code', value: string }
    | { type: 'link', href: string | null, children: ReadmeInline[] }
    | { type: 'image', alt: string }
    | { type: 'break' }

export type ReadmeAlign = 'left' | 'center' | 'right' | null

export interface ReadmeListItem {
  checked: boolean | null
  children: ReadmeBlock[]
}

export type ReadmeBlock
  = | { type: 'heading', depth: number, children: ReadmeInline[] }
    | { type: 'paragraph', children: ReadmeInline[] }
    | { type: 'code', lang: string | null, value: string }
    | { type: 'quote', children: ReadmeBlock[] }
    | { type: 'list', ordered: boolean, start: number | null, items: ReadmeListItem[] }
    | { type: 'table', align: ReadmeAlign[], rows: ReadmeInline[][][] }
    | { type: 'rule' }

export interface ProjectReadme {
  file: string
  blocks: ReadmeBlock[]
  truncated: boolean
}
