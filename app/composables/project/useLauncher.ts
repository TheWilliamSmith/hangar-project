import type { StopInput } from '../../../shared/schemas/runtime'
import type { OpenResult, OpenTarget } from '../../../shared/types/launch'
import type { Project } from '../../../shared/types/project'
import type { RuntimeGroup } from '../../../shared/types/runtime'
import type { LaunchShortcut } from '../../types/project/shortcuts'
import { projectPagePath } from '../../utils/project/projects'
import { SHORTCUT_META } from '../../utils/project/shortcuts'
import { errorMessage } from '../../utils/ui/errors'
import { openExternal } from '../../utils/ui/external'
import { useInsights } from './useInsights'

export function useLauncher() {
  const error = useState<string | null>('launch-error', () => null)
  const notice = useState<string | null>('launch-notice', () => null)
  const { insightOf } = useInsights()

  async function follow(request: Promise<OpenResult>, message: string): Promise<void> {
    error.value = null
    notice.value = null
    try {
      const { url } = await request
      window.location.href = url
      notice.value = message
      await refreshNuxtData('projects')
    }
    catch (failure) {
      error.value = errorMessage(failure)
    }
  }

  function projectEndpoint(project: Project, action: 'open' | 'run'): string {
    return `/api/projects/${encodeURIComponent(project.id)}/${action}`
  }

  function open(project: Project, target: OpenTarget): Promise<void> {
    const request = $fetch<OpenResult>(projectEndpoint(project, 'open'), { method: 'POST', body: { target } })
    return follow(request, `Opening ${project.name} in ${SHORTCUT_META[target].label}`)
  }

  function run(project: Project, target?: string): Promise<void> {
    const request = $fetch<OpenResult>(projectEndpoint(project, 'run'), { method: 'POST', body: target === undefined ? {} : { target } })
    return follow(request, target === undefined ? `Running ${project.name} in Warp` : `Running make ${target} for ${project.name} in Warp`)
  }

  function relaunch(group: RuntimeGroup): Promise<void> {
    const request = $fetch<OpenResult>('/api/runtime/relaunch', { method: 'POST', body: { key: group.key } })
    const where = group.kind === 'devcontainer' ? 'VS Code' : 'Warp'
    return follow(request, `Relaunching ${group.name} in ${where}`)
  }

  function stop(input: StopInput, label: string): Promise<void> {
    const request = $fetch<OpenResult>('/api/runtime/stop', { method: 'POST', body: input })
    return follow(request, `Stopping ${label} in Warp`)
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
    await (shortcut === 'run' ? run(project) : open(project, shortcut))
  }

  return { open, run, relaunch, stop, launch, error, notice }
}
