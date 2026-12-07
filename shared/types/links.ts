export const GENERAL_LINK_ICONS = [
  'link', 'globe', 'laptop', 'server', 'monitor', 'smartphone', 'flask', 'rocket', 'test-tube', 'bug',
  'book', 'file', 'notebook', 'scroll', 'presentation', 'dashboard', 'chart-line', 'chart-bar', 'activity', 'gauge',
  'database', 'cloud', 'network', 'webhook', 'cpu', 'hard-drive', 'shield', 'lock', 'key', 'users',
  'user', 'mail', 'message', 'calendar', 'kanban', 'todo', 'ticket', 'palette', 'pen', 'image',
  'video', 'headphones', 'newspaper', 'megaphone', 'life-buoy', 'graduation-cap', 'briefcase', 'building', 'cart', 'credit-card',
  'settings', 'wrench', 'terminal', 'code', 'git-branch', 'package', 'layers', 'map', 'compass', 'home',
  'star', 'heart', 'zap', 'bell', 'search', 'folder',
] as const

export const TOOL_LINK_ICONS = [
  'linear', 'jira', 'confluence', 'notion', 'trello', 'asana', 'clickup', 'todoist', 'basecamp', 'shortcut',
  'airtable', 'figma', 'framer', 'sketch', 'dribbble', 'behance', 'excalidraw', 'miro', 'storybook', 'github',
  'gitlab', 'bitbucket', 'githubactions', 'circleci', 'jenkins', 'argo', 'vercel', 'netlify', 'cloudflare', 'render',
  'railway', 'flydotio', 'digitalocean', 'googlecloud', 'ovh', 'scaleway', 'hetzner', 'coolify', 'docker', 'kubernetes',
  'portainer', 'traefikproxy', 'nginx', 'terraform', 'vault', 'supabase', 'firebase', 'planetscale', 'neon', 'turso',
  'mongodb', 'postgresql', 'redis', 'prisma', 'elastic', 'kibana', 'sentry', 'datadog', 'grafana', 'prometheus',
  'newrelic', 'posthog', 'mixpanel', 'googleanalytics', 'plausibleanalytics', 'matomo', 'umami', 'hotjar', 'stripe', 'postman',
  'swagger', 'algolia', 'contentful', 'sanity', 'strapi', 'auth0', 'okta', 'npm', 'expo', 'appstore',
  'googleplay', 'apple', 'android', 'cypress', 'vitest', 'codecov', 'snyk', 'readthedocs', 'gitbook', 'docusaurus',
  'mintlify', 'obsidian', 'googledrive', 'googledocs', 'googlesheets', 'dropbox', 'youtube', 'loom', 'discord', 'zoom',
  'googlemeet', 'gmail', 'googlecalendar', 'calendly', 'intercom', 'zendesk', 'hubspot', 'mailchimp', 'wordpress', 'shopify',
  'webflow', 'ghost', 'medium', 'anthropic', 'huggingface',
] as const

export const LINK_ICONS = [...GENERAL_LINK_ICONS, ...TOOL_LINK_ICONS] as const

export type GeneralLinkIcon = (typeof GENERAL_LINK_ICONS)[number]

export type ToolLinkIcon = (typeof TOOL_LINK_ICONS)[number]

export type LinkIcon = (typeof LINK_ICONS)[number]

export const MAX_LINKS = 30

export interface ProjectLink {
  label: string
  url: string
  icon: LinkIcon
}
