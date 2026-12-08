import { computed, nextTick, onBeforeUnmount, onMounted, type Ref } from 'vue'
import type { ProjectNode } from '../../../shared/types/project'
import type { ListKeyHandlers, NavigationCommand } from '../../types/project/list-keys'
import { isNavigationCommand, isPageCommand, listCommand, steppedId } from '../../utils/project/list-keys'
import { isGroup } from '../../utils/project/projects'
import { provideListSelection } from './useListSelection'

const OVERLAY = '[role="dialog"], [role="menu"]'

function hasOverlay(): boolean {
  return document.querySelector(OVERLAY) !== null
}

function reveal(id: string): void {
  document.querySelector(`[data-project-id="${CSS.escape(id)}"]`)?.scrollIntoView?.({ block: 'nearest' })
}

export function useListKeyboard(items: Ref<ProjectNode[]>, handlers: ListKeyHandlers) {
  const selectedId = provideListSelection()
  const ids = computed(() => items.value.map(item => item.id))
  const selected = computed(() => items.value.find(item => item.id === selectedId.value) ?? null)

  async function select(id: string | null): Promise<void> {
    selectedId.value = id
    if (id) {
      await nextTick()
      reveal(id)
    }
  }

  function collapse(project: ProjectNode): void {
    if (isGroup(project) && !handlers.isCollapsed(project.id)) {
      handlers.toggleGroup(project.id)
      return
    }
    if (project.parentId && ids.value.includes(project.parentId)) {
      select(project.parentId)
    }
  }

  const navigation: Record<NavigationCommand, () => void> = {
    next: () => select(steppedId(ids.value, selected.value?.id ?? null, 1)),
    previous: () => select(steppedId(ids.value, selected.value?.id ?? null, -1)),
    first: () => select(ids.value[0] ?? null),
    last: () => select(ids.value.at(-1) ?? null),
    expand: () => {
      if (selected.value && isGroup(selected.value) && handlers.isCollapsed(selected.value.id)) {
        handlers.toggleGroup(selected.value.id)
      }
    },
    collapse: () => {
      if (selected.value) {
        collapse(selected.value)
      }
    },
    deselect: () => select(null),
  }

  function onKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || hasOverlay()) {
      return
    }
    const command = listCommand(event)
    if (command === null) {
      return
    }
    if (isNavigationCommand(command)) {
      event.preventDefault()
      navigation[command]()
    }
    else if (isPageCommand(command)) {
      event.preventDefault()
      handlers.page(command)
    }
    else if (selected.value) {
      event.preventDefault()
      handlers.action(command, selected.value)
    }
  }

  onMounted(() => window.addEventListener('keydown', onKeydown))
  onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

  return { selectedId, selected, select }
}
