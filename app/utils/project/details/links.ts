import { isWebUrl } from '../../../../shared/schemas/links'
import type { LinkIcon, ProjectLink } from '../../../../shared/types/links'
import { linkIconLabel } from './link-icons'

const HOST_ICONS: [host: string, icon: LinkIcon][] = [
  ['linear.app', 'linear'],
  ['atlassian.net', 'jira'],
  ['notion.so', 'notion'],
  ['notion.site', 'notion'],
  ['trello.com', 'trello'],
  ['asana.com', 'asana'],
  ['clickup.com', 'clickup'],
  ['todoist.com', 'todoist'],
  ['basecamp.com', 'basecamp'],
  ['airtable.com', 'airtable'],
  ['figma.com', 'figma'],
  ['framer.com', 'framer'],
  ['dribbble.com', 'dribbble'],
  ['behance.net', 'behance'],
  ['excalidraw.com', 'excalidraw'],
  ['miro.com', 'miro'],
  ['chromatic.com', 'storybook'],
  ['github.com', 'github'],
  ['github.io', 'github'],
  ['gitlab.com', 'gitlab'],
  ['bitbucket.org', 'bitbucket'],
  ['circleci.com', 'circleci'],
  ['vercel.app', 'vercel'],
  ['vercel.com', 'vercel'],
  ['netlify.app', 'netlify'],
  ['netlify.com', 'netlify'],
  ['cloudflare.com', 'cloudflare'],
  ['pages.dev', 'cloudflare'],
  ['workers.dev', 'cloudflare'],
  ['render.com', 'render'],
  ['onrender.com', 'render'],
  ['railway.app', 'railway'],
  ['railway.com', 'railway'],
  ['fly.io', 'flydotio'],
  ['fly.dev', 'flydotio'],
  ['digitalocean.com', 'digitalocean'],
  ['console.cloud.google.com', 'googlecloud'],
  ['ovh.com', 'ovh'],
  ['scaleway.com', 'scaleway'],
  ['hetzner.com', 'hetzner'],
  ['hub.docker.com', 'docker'],
  ['supabase.com', 'supabase'],
  ['supabase.co', 'supabase'],
  ['firebase.google.com', 'firebase'],
  ['planetscale.com', 'planetscale'],
  ['neon.tech', 'neon'],
  ['turso.tech', 'turso'],
  ['mongodb.com', 'mongodb'],
  ['prisma.io', 'prisma'],
  ['sentry.io', 'sentry'],
  ['datadoghq.com', 'datadog'],
  ['datadoghq.eu', 'datadog'],
  ['grafana.net', 'grafana'],
  ['grafana.com', 'grafana'],
  ['newrelic.com', 'newrelic'],
  ['posthog.com', 'posthog'],
  ['mixpanel.com', 'mixpanel'],
  ['analytics.google.com', 'googleanalytics'],
  ['plausible.io', 'plausibleanalytics'],
  ['umami.is', 'umami'],
  ['hotjar.com', 'hotjar'],
  ['stripe.com', 'stripe'],
  ['postman.com', 'postman'],
  ['swagger.io', 'swagger'],
  ['algolia.com', 'algolia'],
  ['contentful.com', 'contentful'],
  ['sanity.io', 'sanity'],
  ['auth0.com', 'auth0'],
  ['okta.com', 'okta'],
  ['npmjs.com', 'npm'],
  ['expo.dev', 'expo'],
  ['apps.apple.com', 'appstore'],
  ['appstoreconnect.apple.com', 'appstore'],
  ['play.google.com', 'googleplay'],
  ['cypress.io', 'cypress'],
  ['codecov.io', 'codecov'],
  ['snyk.io', 'snyk'],
  ['readthedocs.io', 'readthedocs'],
  ['gitbook.io', 'gitbook'],
  ['mintlify.app', 'mintlify'],
  ['drive.google.com', 'googledrive'],
  ['docs.google.com', 'googledocs'],
  ['sheets.google.com', 'googlesheets'],
  ['dropbox.com', 'dropbox'],
  ['youtube.com', 'youtube'],
  ['youtu.be', 'youtube'],
  ['loom.com', 'loom'],
  ['discord.com', 'discord'],
  ['discord.gg', 'discord'],
  ['zoom.us', 'zoom'],
  ['meet.google.com', 'googlemeet'],
  ['mail.google.com', 'gmail'],
  ['calendar.google.com', 'googlecalendar'],
  ['calendly.com', 'calendly'],
  ['intercom.com', 'intercom'],
  ['zendesk.com', 'zendesk'],
  ['hubspot.com', 'hubspot'],
  ['mailchimp.com', 'mailchimp'],
  ['wordpress.com', 'wordpress'],
  ['myshopify.com', 'shopify'],
  ['shopify.com', 'shopify'],
  ['webflow.io', 'webflow'],
  ['webflow.com', 'webflow'],
  ['ghost.io', 'ghost'],
  ['medium.com', 'medium'],
  ['claude.ai', 'anthropic'],
  ['anthropic.com', 'anthropic'],
  ['huggingface.co', 'huggingface'],
]

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]', '0.0.0.0']
const LOCAL_SUFFIXES = ['.localhost', '.local', '.test']

function hostOf(url: string): string | null {
  return isWebUrl(url.trim()) ? new URL(url.trim()).hostname.toLowerCase() : null
}

function matchesHost(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`)
}

export function suggestLinkIcon(url: string): LinkIcon | null {
  const host = hostOf(url)
  if (!host) {
    return null
  }
  if (LOCAL_HOSTS.includes(host) || LOCAL_SUFFIXES.some(suffix => host.endsWith(suffix))) {
    return 'laptop'
  }
  const tool = HOST_ICONS.find(([domain]) => matchesHost(host, domain))
  if (tool) {
    return tool[1]
  }
  return host.split('.').some(part => part.includes('staging')) ? 'flask' : null
}

export function defaultLinkLabel(url: string, icon: LinkIcon): string {
  if (icon !== 'link' && icon !== 'globe') {
    return linkIconLabel(icon)
  }
  return hostOf(url)?.replace(/^www\./, '') ?? ''
}

export function withLink(links: ProjectLink[], link: ProjectLink, index: number | null): ProjectLink[] {
  return index === null ? [...links, link] : links.map((current, position) => (position === index ? link : current))
}

export function withoutLink(links: ProjectLink[], index: number): ProjectLink[] {
  return links.filter((_, position) => position !== index)
}

export function movedLink(links: ProjectLink[], index: number, offset: -1 | 1): ProjectLink[] {
  const target = index + offset
  if (index < 0 || index >= links.length || target < 0 || target >= links.length) {
    return links
  }
  const moved = [...links]
  const [link] = moved.splice(index, 1)
  if (link) {
    moved.splice(target, 0, link)
  }
  return moved
}

export function linkKeys(links: ProjectLink[]): string[] {
  const seen = new Map<string, number>()
  return links.map((link) => {
    const occurrence = seen.get(link.url) ?? 0
    seen.set(link.url, occurrence + 1)
    return `${link.url}#${occurrence}`
  })
}
