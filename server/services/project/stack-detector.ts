import type { Dirent } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { STACK_IDS, type StackId } from '../../../shared/types/stack'
import type { StackDetector } from '../../types/stack'

interface StackRule {
  files?: RegExp
  directories?: RegExp
}

const CONFIG = '\\.(?:js|cjs|mjs|ts|cts|mts)$'

const RULES: Record<StackId, StackRule> = {
  nuxt: { files: new RegExp(`^nuxt\\.config${CONFIG}`) },
  next: { files: new RegExp(`^next\\.config${CONFIG}`) },
  nestjs: { files: /^nest-cli\.json$/ },
  angular: { files: /^angular\.json$/ },
  svelte: { files: new RegExp(`^svelte\\.config${CONFIG}`) },
  astro: { files: new RegExp(`^astro\\.config${CONFIG}`) },
  vite: { files: new RegExp(`^vite\\.config${CONFIG}`) },
  laravel: { files: /^artisan$/ },
  symfony: { files: /^symfony\.lock$/ },
  node: { files: /^package\.json$/ },
  deno: { files: /^deno\.jsonc?$/ },
  bun: { files: /^bun\.lockb?$/ },
  typescript: { files: /^tsconfig(?:\.[\w-]+)?\.json$/ },
  python: { files: /^(?:pyproject\.toml|requirements(?:[-.\w]*)\.txt|setup\.py|Pipfile|uv\.lock)$/ },
  go: { files: /^go\.mod$/ },
  rust: { files: /^Cargo\.toml$/ },
  php: { files: /^composer\.json$/ },
  ruby: { files: /^Gemfile$/ },
  java: { files: /^(?:pom\.xml|build\.gradle(?:\.kts)?|settings\.gradle(?:\.kts)?)$/ },
  dotnet: { files: /\.(?:csproj|fsproj|sln)$/ },
  prisma: { files: /^schema\.prisma$/, directories: /^prisma$/ },
  tailwind: { files: new RegExp(`^tailwind\\.config${CONFIG}`) },
  pnpm: { files: /^pnpm-(?:lock|workspace)\.yaml$/ },
  yarn: { files: /^(?:yarn\.lock|\.yarnrc\.yml)$/ },
  npm: { files: /^(?:package-lock|npm-shrinkwrap)\.json$/ },
  docker: { files: /^(?:Dockerfile(?:\.[\w-]+)?|(?:docker-)?compose(?:\.[\w-]+)?\.ya?ml)$/ },
  terraform: { files: /\.tf$/ },
  helm: { files: /^Chart\.yaml$/ },
  ansible: { files: /^(?:ansible\.cfg|playbook\.ya?ml)$/ },
}

function matches(rule: StackRule, entries: Dirent[]): boolean {
  return entries.some(entry =>
    (entry.isFile() && rule.files?.test(entry.name))
    || (entry.isDirectory() && rule.directories?.test(entry.name)),
  )
}

export function createStackDetector(): StackDetector {
  return {
    async detect(path: string): Promise<StackId[]> {
      const entries = await readdir(path, { withFileTypes: true }).catch(() => [])
      return STACK_IDS.filter(id => matches(RULES[id], entries))
    },
  }
}
