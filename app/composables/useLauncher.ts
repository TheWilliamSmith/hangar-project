import type { OpenResult, OpenTarget } from '../../shared/types/launch'
import type { Project } from '../../shared/types/project'
import { errorMessage } from '../utils/projects'

export function useLauncher() {
  const error = useState<string | null>('launch-error', () => null)

  async function open(project: Project, target: OpenTarget): Promise<void> {
    error.value = null
    try {
      const { url } = await $fetch<OpenResult>(`/api/projects/${encodeURIComponent(project.id)}/open`, {
        method: 'POST',
        body: { target },
      })
      window.location.href = url
      await refreshNuxtData('projects')
    }
    catch (failure) {
      error.value = errorMessage(failure)
    }
  }

  return { open, error }
}
