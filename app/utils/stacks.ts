import type { StackId } from '../../shared/types/stack'

export interface StackMeta {
  label: string
  color: string
}

export const STACK_META: Record<StackId, StackMeta> = {
  nuxt: { label: 'Nuxt', color: '#00c58e' },
  next: { label: 'Next.js', color: '#17171a' },
  nestjs: { label: 'NestJS', color: '#e0234e' },
  angular: { label: 'Angular', color: '#dd0031' },
  svelte: { label: 'Svelte', color: '#ff3e00' },
  astro: { label: 'Astro', color: '#bc52ee' },
  vite: { label: 'Vite', color: '#646cff' },
  laravel: { label: 'Laravel', color: '#ff2d20' },
  symfony: { label: 'Symfony', color: '#17171a' },
  node: { label: 'Node', color: '#5fa04e' },
  deno: { label: 'Deno', color: '#17171a' },
  bun: { label: 'Bun', color: '#c9a66b' },
  typescript: { label: 'TypeScript', color: '#3178c6' },
  python: { label: 'Python', color: '#3776ab' },
  go: { label: 'Go', color: '#00add8' },
  rust: { label: 'Rust', color: '#b7410e' },
  php: { label: 'PHP', color: '#777bb4' },
  ruby: { label: 'Ruby', color: '#cc342d' },
  java: { label: 'Java', color: '#e76f00' },
  dotnet: { label: '.NET', color: '#512bd4' },
  prisma: { label: 'Prisma', color: '#2d3748' },
  tailwind: { label: 'Tailwind', color: '#06b6d4' },
  docker: { label: 'Docker', color: '#2496ed' },
  terraform: { label: 'Terraform', color: '#7b42bc' },
  helm: { label: 'Helm', color: '#0f1689' },
  ansible: { label: 'Ansible', color: '#ee0000' },
}

export function stackLabels(ids: StackId[]): string[] {
  return ids.map(id => STACK_META[id].label)
}
