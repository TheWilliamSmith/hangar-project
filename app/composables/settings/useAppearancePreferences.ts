import { DATE_STYLES, DENSITIES, MOTIONS } from '../../utils/settings/appearance'
import { useCookieChoice } from '../ui/useCookieChoice'

export function useAppearancePreferences() {
  const density = useCookieChoice('hangar-density', DENSITIES, 'comfortable')
  const motion = useCookieChoice('hangar-motion', MOTIONS, 'full')
  const dates = useCookieChoice('hangar-dates', DATE_STYLES, 'relative')
  return { density, motion, dates }
}
