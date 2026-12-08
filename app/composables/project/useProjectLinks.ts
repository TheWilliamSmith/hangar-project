import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'
import type { ProjectLink } from '../../../shared/types/links'
import type { Project } from '../../../shared/types/project'
import { movedLink, withLink, withoutLink } from '../../utils/project/details/links'
import { errorMessage } from '../../utils/ui/errors'
import { useProjects } from './useProjects'

export function useProjectLinks(project: Ref<Project>) {
  const { update } = useProjects()

  const formOpen = ref(false)
  const editingIndex = ref<number | null>(null)
  const deletingIndex = ref<number | null>(null)
  const pending = ref(false)
  const error = ref<string | null>(null)

  const editing = computed(() => (editingIndex.value === null ? null : project.value.links[editingIndex.value] ?? null))
  const deleting = computed(() => (deletingIndex.value === null ? null : project.value.links[deletingIndex.value] ?? null))

  async function save(links: ProjectLink[], onSuccess: () => void = () => {}): Promise<void> {
    pending.value = true
    error.value = null
    try {
      await update(project.value.id, { links })
      onSuccess()
    }
    catch (failure) {
      error.value = errorMessage(failure)
    }
    finally {
      pending.value = false
    }
  }

  function openAdd(): void {
    editingIndex.value = null
    error.value = null
    formOpen.value = true
  }

  function openEdit(index: number): void {
    editingIndex.value = index
    error.value = null
    formOpen.value = true
  }

  function openDelete(index: number): void {
    deletingIndex.value = index
    error.value = null
  }

  function closeForm(): void {
    formOpen.value = false
  }

  function closeDelete(): void {
    deletingIndex.value = null
  }

  function submit(link: ProjectLink): Promise<void> {
    return save(withLink(project.value.links, link, editingIndex.value), closeForm)
  }

  function keep(link: ProjectLink): Promise<void> {
    return save(withLink(project.value.links, link, null))
  }

  function confirmDelete(): Promise<void> {
    const index = deletingIndex.value
    return index === null ? Promise.resolve() : save(withoutLink(project.value.links, index), closeDelete)
  }

  function move(index: number, offset: -1 | 1): Promise<void> {
    return save(movedLink(project.value.links, index, offset))
  }

  return reactive({
    formOpen,
    editing,
    deleting,
    pending,
    error,
    openAdd,
    openEdit,
    openDelete,
    closeForm,
    closeDelete,
    submit,
    keep,
    confirmDelete,
    move,
  })
}
