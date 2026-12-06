export const STACK_IDS = [
  'nuxt',
  'next',
  'nestjs',
  'angular',
  'svelte',
  'astro',
  'vite',
  'laravel',
  'symfony',
  'node',
  'deno',
  'bun',
  'typescript',
  'python',
  'go',
  'rust',
  'php',
  'ruby',
  'java',
  'dotnet',
  'prisma',
  'tailwind',
  'docker',
  'terraform',
  'helm',
  'ansible',
] as const

export type StackId = (typeof STACK_IDS)[number]

export type ProjectStacks = Record<string, StackId[]>
