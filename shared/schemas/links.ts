import { LINK_ICONS, MAX_LINKS } from '../types/links'
import { z } from './zod'

const WEB_PROTOCOLS = new Set(['http:', 'https:'])

function parseUrl(value: string): URL | null {
  try {
    return new URL(value)
  }
  catch {
    return null
  }
}

export function isWebUrl(value: string): boolean {
  const url = parseUrl(value)
  return url !== null && WEB_PROTOCOLS.has(url.protocol) && !url.username && !url.password
}

export function comparableUrl(value: string): string {
  const url = parseUrl(value)
  if (!url) {
    return value
  }
  url.hash = ''
  return url.href.replace(/\/$/, '').toLowerCase()
}

export const linkUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(isWebUrl, 'Enter a full http:// or https:// URL without credentials')
  .transform(value => new URL(value).href)

export const projectLinkSchema = z.object({
  label: z.string().trim().min(1, 'Label is required').max(60),
  url: linkUrlSchema,
  icon: z.enum(LINK_ICONS),
})

export const projectLinksSchema = z.array(projectLinkSchema).max(MAX_LINKS, `A project can have at most ${MAX_LINKS} links`)
