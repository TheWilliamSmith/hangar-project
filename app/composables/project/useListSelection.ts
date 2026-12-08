import { inject, provide, ref, type InjectionKey, type Ref } from 'vue'

const LIST_SELECTION: InjectionKey<Ref<string | null>> = Symbol('list-selection')

export function provideListSelection(): Ref<string | null> {
  const selectedId = ref<string | null>(null)
  provide(LIST_SELECTION, selectedId)
  return selectedId
}

export function useListSelection() {
  const selectedId = inject(LIST_SELECTION, ref<string | null>(null))

  function isSelected(id: string): boolean {
    return selectedId.value === id
  }

  return { isSelected }
}
