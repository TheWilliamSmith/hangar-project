import type { ProjectStacks, StackId } from '../../shared/types/stack'

const NONE: StackId[] = []

export function useStacks() {
  const { data, refresh } = useFetch<ProjectStacks>('/api/stacks', {
    key: 'stacks',
    server: false,
    lazy: true,
    default: () => ({}),
  })

  function stacksOf(id: string): StackId[] {
    return data.value?.[id] ?? NONE
  }

  return { stacks: data, stacksOf, refresh }
}
