import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'
import type { Project } from '../../../shared/types/project'
import { MAX_RUN_COMMANDS } from '../../../shared/types/run'
import { plannedRunCommands } from '../../../shared/utils/run'
import { checkRunCommands, runDraft, withoutRunCommand, withRunCommand } from '../../utils/project/details/run'
import { errorMessage } from '../../utils/ui/errors'
import { useProjects } from './useProjects'

export function useProjectRun(project: Ref<Project>, suggestions: Ref<string[]>) {
  const { update } = useProjects()

  const editing = ref(false)
  const draft = ref<string[]>([])
  const pending = ref(false)
  const error = ref<string | null>(null)

  const custom = computed(() => project.value.runCommands)
  const planned = computed(() => plannedRunCommands(custom.value, suggestions.value))
  const detected = computed(() => !custom.value.length && planned.value.length > 0)
  const check = computed(() => checkRunCommands(draft.value))
  const full = computed(() => draft.value.filter(item => item.trim()).length >= MAX_RUN_COMMANDS)
  const extraSuggestions = computed(() => suggestions.value.filter(command => !draft.value.includes(command)))

  async function save(commands: string[]): Promise<void> {
    pending.value = true
    error.value = null
    try {
      await update(project.value.id, { runCommands: commands })
      editing.value = false
    }
    catch (failure) {
      error.value = errorMessage(failure)
    }
    finally {
      pending.value = false
    }
  }

  function edit(): void {
    draft.value = runDraft(custom.value, planned.value)
    error.value = null
    editing.value = true
  }

  function cancel(): void {
    editing.value = false
    error.value = null
  }

  function addPane(): void {
    if (!full.value) {
      draft.value = [...draft.value, '']
    }
  }

  function addSuggestion(command: string): void {
    draft.value = withRunCommand(draft.value, command)
  }

  function removePane(index: number): void {
    draft.value = withoutRunCommand(draft.value, index)
  }

  function submit(): Promise<void> {
    return check.value.errors.some(Boolean) ? Promise.resolve() : save(check.value.commands)
  }

  function resetToDetected(): Promise<void> {
    return save([])
  }

  return reactive({
    editing,
    draft,
    pending,
    error,
    custom,
    planned,
    detected,
    check,
    full,
    extraSuggestions,
    edit,
    cancel,
    addPane,
    addSuggestion,
    removePane,
    submit,
    resetToDetected,
  })
}
