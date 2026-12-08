import { STATS_RANGES } from '../../../shared/types/stats'
import { CHANGES_FILE_LIMITS, HIDDEN_CHANGES, START_PAGES } from '../../utils/settings/workspace'
import { useCookieChoice } from '../ui/useCookieChoice'

export function useWorkspacePreferences() {
  const startPage = useCookieChoice('hangar-start-page', START_PAGES, 'projects')
  const changesFiles = useCookieChoice('hangar-changes-files', CHANGES_FILE_LIMITS, 'eight')
  const hiddenChanges = useCookieChoice('hangar-changes-hidden', HIDDEN_CHANGES, 'hidden')
  const statsRange = useCookieChoice('hangar-stats-range', STATS_RANGES, '30d')
  return { startPage, changesFiles, hiddenChanges, statsRange }
}
