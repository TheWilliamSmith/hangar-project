import { formatWhen } from '../../utils/ui/format'
import { useAppearancePreferences } from './useAppearancePreferences'

export function useDateFormat(): (date: string, now: Date) => string {
  const { dates } = useAppearancePreferences()
  return (date, now) => formatWhen(date, now, dates.value)
}
