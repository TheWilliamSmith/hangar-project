import type { RemoteRepository } from '../../shared/types/insight'
import type { OpenResult, OpenTarget } from '../../shared/types/launch'
import type { Project } from '../../shared/types/project'
import type { Shortcut } from '../../shared/types/settings'
import { errorMessage } from '../utils/projects'

export function useLauncher() {
  const error = useState<string | null>('launch-error', () => null)
  const { insightOf } = useInsights()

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

  function openRemote(remote: RemoteRepository | null): void {
    if (remote) {
      window.open(remote.url, '_blank', 'noopener,noreferrer')
    }
  }

  function launch(project: Project, shortcut: Shortcut): Promise<void> {
    if (shortcut === 'remote') {
      openRemote(insightOf(project.id).remote)
      return Promise.resolve()
    }
    return open(project, shortcut)
  }

  return { open, launch, error }
}
