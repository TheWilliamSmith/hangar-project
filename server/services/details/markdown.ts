import type { Nodes, Root, RootContent } from 'mdast'
import { fromMarkdown } from 'mdast-util-from-markdown'
import { gfmFromMarkdown } from 'mdast-util-gfm'
import { gfm } from 'micromark-extension-gfm'
import { isWebUrl } from '../../../shared/schemas/links'
import type { ReadmeAlign, ReadmeBlock, ReadmeInline, ReadmeListItem } from '../../../shared/types/readme'

const MAX_NODES = 6000
const MAX_DEPTH = 8
const CODE_MAX_LENGTH = 20_000
const LANG_PATTERN = /^[\w+#.-]{1,30}$/

export interface MarkdownDocument {
  blocks: ReadmeBlock[]
  truncated: boolean
}

interface Context {
  budget: number
  truncated: boolean
  definitions: Map<string, string>
}

export function safeHref(url: string): string | null {
  if (isWebUrl(url)) {
    return new URL(url).href
  }
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'mailto:' ? parsed.href : null
  }
  catch {
    return null
  }
}

function spend(context: Context): boolean {
  if (context.budget <= 0) {
    context.truncated = true
    return false
  }
  context.budget--
  return true
}

function collectDefinitions(node: Nodes, definitions: Map<string, string>): void {
  if (node.type === 'definition') {
    definitions.set(node.identifier, node.url)
  }
  if ('children' in node) {
    for (const child of node.children) {
      collectDefinitions(child, definitions)
    }
  }
}

function toInlines(nodes: Nodes[], context: Context, depth: number): ReadmeInline[] {
  if (depth > MAX_DEPTH) {
    return []
  }
  const result: ReadmeInline[] = []
  for (const node of nodes) {
    if (!spend(context)) {
      break
    }
    const inline = toInline(node, context, depth)
    if (inline) {
      result.push(inline)
    }
  }
  return result
}

function toInline(node: Nodes, context: Context, depth: number): ReadmeInline | null {
  switch (node.type) {
    case 'text':
      return { type: 'text', value: node.value }
    case 'strong':
    case 'emphasis':
    case 'delete':
      return { type: node.type, children: toInlines(node.children, context, depth + 1) }
    case 'inlineCode':
      return { type: 'code', value: node.value }
    case 'break':
      return { type: 'break' }
    case 'link':
      return { type: 'link', href: safeHref(node.url), children: toInlines(node.children, context, depth + 1) }
    case 'linkReference': {
      const url = context.definitions.get(node.identifier)
      return { type: 'link', href: url ? safeHref(url) : null, children: toInlines(node.children, context, depth + 1) }
    }
    case 'image':
    case 'imageReference':
      return { type: 'image', alt: node.alt ?? '' }
    default:
      return null
  }
}

function toListItem(node: Nodes, context: Context, depth: number): ReadmeListItem | null {
  if (node.type !== 'listItem') {
    return null
  }
  return { checked: node.checked ?? null, children: toBlocks(node.children, context, depth + 1) }
}

function toBlock(node: RootContent, context: Context, depth: number): ReadmeBlock | null {
  switch (node.type) {
    case 'heading':
      return { type: 'heading', depth: node.depth, children: toInlines(node.children, context, depth + 1) }
    case 'paragraph': {
      const children = toInlines(node.children, context, depth + 1)
      return children.length ? { type: 'paragraph', children } : null
    }
    case 'code':
      return { type: 'code', lang: node.lang && LANG_PATTERN.test(node.lang) ? node.lang : null, value: node.value.slice(0, CODE_MAX_LENGTH) }
    case 'blockquote':
      return { type: 'quote', children: toBlocks(node.children, context, depth + 1) }
    case 'list':
      return {
        type: 'list',
        ordered: node.ordered === true,
        start: node.ordered && typeof node.start === 'number' ? node.start : null,
        items: node.children.map(item => toListItem(item, context, depth)).filter(item => item !== null),
      }
    case 'table':
      return {
        type: 'table',
        align: (node.align ?? []).map(value => value ?? null) as ReadmeAlign[],
        rows: node.children.map(row => row.children.map(cell => toInlines(cell.children, context, depth + 1))),
      }
    case 'thematicBreak':
      return { type: 'rule' }
    default:
      return null
  }
}

function toBlocks(nodes: RootContent[], context: Context, depth: number): ReadmeBlock[] {
  if (depth > MAX_DEPTH) {
    context.truncated = true
    return []
  }
  const result: ReadmeBlock[] = []
  for (const node of nodes) {
    if (!spend(context)) {
      break
    }
    const block = toBlock(node, context, depth)
    if (block) {
      result.push(block)
    }
  }
  return result
}

export function parseMarkdown(markdown: string): MarkdownDocument {
  const tree: Root = fromMarkdown(markdown, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] })
  const context: Context = { budget: MAX_NODES, truncated: false, definitions: new Map() }
  collectDefinitions(tree, context.definitions)
  const blocks = toBlocks(tree.children, context, 0)
  return { blocks, truncated: context.truncated }
}

export function plainTextDocument(text: string): MarkdownDocument {
  return { blocks: [{ type: 'code', lang: null, value: text.slice(0, CODE_MAX_LENGTH) }], truncated: text.length > CODE_MAX_LENGTH }
}
