import type { Ref } from 'vue'
import { computed, ref } from 'vue'
import { MAX_NOTES_LENGTH } from '../../../shared/types/notes'
import type { Project } from '../../../shared/types/project'
import { normalizeNotes } from '../../../shared/utils/notes'
import { errorMessage } from '../../utils/ui/errors'
import { useProjects } from './useProjects'

export function useProjectNotes(project: Ref<Project>) {
  const { update } = useProjects()

  const editing = ref(false)
  const draft = ref('')
  const pending = ref(false)
  const error = ref<string | null>(null)

  const length = computed(() => normalizeNotes(draft.value).length)
  const tooLong = computed(() => length.value > MAX_NOTES_LENGTH)
  const dirty = computed(() => normalizeNotes(draft.value) !== project.value.notes)

  function edit(): void {
    draft.value = project.value.notes
    error.value = null
    editing.value = true
  }

  function cancel(): void {
    editing.value = false
    error.value = null
  }

  async function save(): Promise<void> {
    if (pending.value || tooLong.value) {
      return
    }
    if (!dirty.value) {
      cancel()
      return
    }
    pending.value = true
    error.value = null
    try {
      await update(project.value.id, { notes: draft.value })
      editing.value = false
    }
    catch (failure) {
      error.value = errorMessage(failure)
    }
    finally {
      pending.value = false
    }
  }

  return { editing, draft, pending, error, length, tooLong, dirty, edit, cancel, save }
}
