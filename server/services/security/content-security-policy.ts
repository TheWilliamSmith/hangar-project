import { randomBytes } from 'node:crypto'

const NONCE_BYTES = 16

const SCRIPT_OPEN_TAG = /<script(?=[\s>])(?![^>]*\snonce=)/g

const POLICY: Record<string, string[]> = {
  'default-src': ['\'self\''],
  'script-src': ['\'self\''],
  'style-src': ['\'self\'', '\'unsafe-inline\''],
  'img-src': ['\'self\'', 'data:'],
  'connect-src': ['\'self\''],
  'object-src': ['\'none\''],
  'frame-ancestors': ['\'none\''],
  'base-uri': ['\'none\''],
  'form-action': ['\'self\''],
}

export function createNonce(): string {
  return randomBytes(NONCE_BYTES).toString('base64')
}

export function contentSecurityPolicy(nonce: string): string {
  return Object.entries(POLICY)
    .map(([directive, sources]) => [directive, ...sources, ...(directive === 'script-src' ? [`'nonce-${nonce}'`] : [])].join(' '))
    .join('; ')
}

export function withNonce(chunks: string[], nonce: string): string[] {
  return chunks.map(chunk => chunk.replace(SCRIPT_OPEN_TAG, `<script nonce="${nonce}"`))
}
