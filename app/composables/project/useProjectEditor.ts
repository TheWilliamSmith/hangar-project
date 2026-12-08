import { computed, reactive, ref } from 'vue'
import type { CreateProjectInput } from '../../../shared/schemas/project'
import type { Project } from '../../../shared/types/project'
import type { ProjectEditorOptions } from '../../types/project/project-editor'
import { descendantIds, findProject, groupOptions, isArchived } from '../../utils/project/projects'
import { tagCounts } from '../../utils/project/tags'
import { errorMessage } from '../../utils/ui/errors'
import { useProjects } from './useProjects'

export function useProjectEditor(options: ProjectEditorOptions = {}) {
  const { projects, create, update, remove } = useProjects()

  const formOpen = ref(false)
  const editing = ref<Project | null>(null)
  const deleting = ref<Project | null>(null)
  const pending = ref(false)
  const error = ref<string | null>(null)

  const groups = computed(() => groupOptions(projects.value, editing.value?.id ?? null))
  const tags = computed(() => tagCounts(projects.value))

  const deleteMessage = computed(() => {
    const target = deleting.value ? findProject(projects.value, deleting.value.id) : null
    const children = target ? descendantIds(target).length : 0
    const suffix = children > 0 ? ` Its ${children} sub-project${children > 1 ? 's' : ''} will be removed too.` : ''
    return `"${deleting.value?.name}" will be removed from Hangar. The folder on disk is not touched.${suffix}`
  })

  async function run(action: () => Promise<void>, onSuccess: () => void): Promise<void> {
    pending.value = true
    error.value = null
    try {
      await action()
      options.onChange?.()
      onSuccess()
    }
    catch (failure) {
      error.value = errorMessage(failure)
    }
    finally {
      pending.value = false
    }
  }

  function openCreate(): void {
    editing.value = null
    error.value = null
    formOpen.value = true
  }

  function openEdit(project: Project): void {
    editing.value = project
    error.value = null
    formOpen.value = true
  }

  function openDelete(project: Project): void {
    deleting.value = project
    error.value = null
  }

  function closeForm(): void {
    formOpen.value = false
  }

  function closeDelete(): void {
    deleting.value = null
  }

  function submitForm(input: CreateProjectInput): Promise<void> {
    const target = editing.value
    return run(
      () => (target ? update(target.id, input) : create(input)),
      closeForm,
    )
  }

  function togglePin(project: Project): Promise<void> {
    return run(
      () => update(project.id, { pinned: !project.pinned }),
      () => {},
    )
  }

  function toggleArchive(project: Project): Promise<void> {
    return run(
      () => update(project.id, { archived: !isArchived(project) }),
      () => {},
    )
  }

  function confirmDelete(): Promise<void> {
    const target = deleting.value
    if (!target) {
      return Promise.resolve()
    }
    return run(
      () => remove(target.id),
      () => {
        closeDelete()
        options.onRemoved?.(target)
      },
    )
  }

  return reactive({
    formOpen,
    editing,
    deleting,
    pending,
    error,
    groups,
    tags,
    deleteMessage,
    openCreate,
    openEdit,
    openDelete,
    closeForm,
    closeDelete,
    submitForm,
    togglePin,
    toggleArchive,
    confirmDelete,
  })
}

export type ProjectEditor = ReturnType<typeof useProjectEditor>
