import { THEMES } from '../../utils/settings/theme'
import { useCookieChoice } from '../ui/useCookieChoice'

export function useTheme() {
  return useCookieChoice('hangar-theme', THEMES, 'system')
}
