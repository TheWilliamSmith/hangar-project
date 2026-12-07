import type { OpenResult, OpenTarget } from '../../shared/types/launch'
import type { Project } from '../../shared/types/project'
import { openExternal } from '../utils/external'
import { errorMessage, projectPagePath } from '../utils/projects'
import type { LaunchShortcut } from '../utils/shortcuts'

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

  async function launch(project: Project, shortcut: LaunchShortcut): Promise<void> {
    if (shortcut === 'details') {
      await navigateTo(projectPagePath(project.id))
      return
    }
    if (shortcut === 'remote') {
      openExternal(insightOf(project.id).remote?.url)
      return
    }
    await open(project, shortcut)
  }

  return { open, launch, error }
}
