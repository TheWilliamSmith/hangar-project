import { PROJECT_VIEWS } from '../../utils/project/projects'
import { NAME_ACTIONS, PROJECT_DETAILS, PROJECT_SORTS } from '../../utils/settings/projects'
import { useCookieChoice } from '../ui/useCookieChoice'
import { useCookieList } from '../ui/useCookieList'

export function useProjectPreferences() {
  const view = useCookieChoice('hangar-view', PROJECT_VIEWS, 'table')
  const sort = useCookieChoice('hangar-project-sort', PROJECT_SORTS, 'name')
  const details = useCookieList('hangar-project-details', PROJECT_DETAILS, PROJECT_DETAILS)
  const nameAction = useCookieChoice('hangar-name-action', NAME_ACTIONS, 'vscode')
  return { view, sort, details, nameAction }
}
