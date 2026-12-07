import {
  siAngular,
  siAnsible,
  siAstro,
  siBun,
  siDeno,
  siDocker,
  siDotnet,
  siGo,
  siHelm,
  siLaravel,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siNpm,
  siNuxt,
  siOpenjdk,
  siPhp,
  siPnpm,
  siPrisma,
  siPython,
  siRuby,
  siRust,
  siSvelte,
  siSymfony,
  siTailwindcss,
  siTerraform,
  siTypescript,
  siVite,
  siYarn,
} from 'simple-icons'
import type { StackId } from '../../shared/types/stack'

export interface StackMeta {
  label: string
  color: string
  darkColor?: string
  icon: string
}

export const STACK_META: Record<StackId, StackMeta> = {
  nuxt: { label: 'Nuxt', color: '#00c58e', icon: siNuxt.path },
  next: { label: 'Next.js', color: '#17171a', darkColor: '#ececef', icon: siNextdotjs.path },
  nestjs: { label: 'NestJS', color: '#e0234e', icon: siNestjs.path },
  angular: { label: 'Angular', color: '#dd0031', icon: siAngular.path },
  svelte: { label: 'Svelte', color: '#ff3e00', icon: siSvelte.path },
  astro: { label: 'Astro', color: '#bc52ee', icon: siAstro.path },
  vite: { label: 'Vite', color: '#646cff', icon: siVite.path },
  laravel: { label: 'Laravel', color: '#ff2d20', icon: siLaravel.path },
  symfony: { label: 'Symfony', color: '#17171a', darkColor: '#ececef', icon: siSymfony.path },
  node: { label: 'Node', color: '#5fa04e', icon: siNodedotjs.path },
  deno: { label: 'Deno', color: '#17171a', darkColor: '#ececef', icon: siDeno.path },
  bun: { label: 'Bun', color: '#c9a66b', icon: siBun.path },
  typescript: { label: 'TypeScript', color: '#3178c6', icon: siTypescript.path },
  python: { label: 'Python', color: '#3776ab', icon: siPython.path },
  go: { label: 'Go', color: '#00add8', icon: siGo.path },
  rust: { label: 'Rust', color: '#b7410e', icon: siRust.path },
  php: { label: 'PHP', color: '#777bb4', icon: siPhp.path },
  ruby: { label: 'Ruby', color: '#cc342d', icon: siRuby.path },
  java: { label: 'Java', color: '#e76f00', icon: siOpenjdk.path },
  dotnet: { label: '.NET', color: '#512bd4', darkColor: '#8f74f2', icon: siDotnet.path },
  prisma: { label: 'Prisma', color: '#2d3748', darkColor: '#a8b6cc', icon: siPrisma.path },
  tailwind: { label: 'Tailwind', color: '#06b6d4', icon: siTailwindcss.path },
  pnpm: { label: 'pnpm', color: '#f69220', icon: siPnpm.path },
  yarn: { label: 'Yarn', color: '#2c8ebb', icon: siYarn.path },
  npm: { label: 'npm', color: '#cb3837', icon: siNpm.path },
  docker: { label: 'Docker', color: '#2496ed', icon: siDocker.path },
  terraform: { label: 'Terraform', color: '#7b42bc', icon: siTerraform.path },
  helm: { label: 'Helm', color: '#0f1689', darkColor: '#7d87f0', icon: siHelm.path },
  ansible: { label: 'Ansible', color: '#ee0000', icon: siAnsible.path },
}

export function stackLabels(ids: StackId[]): string[] {
  return ids.map(id => STACK_META[id].label)
}

export function primaryStack(ids: StackId[]): StackId | null {
  return ids[0] ?? null
}

export function stackColor(id: StackId): string {
  const { color, darkColor } = STACK_META[id]
  return darkColor ? `light-dark(${color}, ${darkColor})` : color
}
