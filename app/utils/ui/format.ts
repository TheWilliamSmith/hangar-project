import type { DateStyle } from '../settings/appearance'

export function formatDateTime(date: string): string {
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date))
}

export function formatRelativeTime(date: string, now: Date): string {
  const seconds = Math.round((now.getTime() - new Date(date).getTime()) / 1000)
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'short' })
  for (const [unit, size] of units) {
    if (seconds >= size) {
      return formatter.format(-Math.floor(seconds / size), unit)
    }
  }
  return 'just now'
}

export function formatShortDate(date: string, now: Date): string {
  const value = new Date(date)
  const sameYear = value.getFullYear() === now.getFullYear()
  const options: Intl.DateTimeFormatOptions = sameYear
    ? { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }
    : { month: 'short', day: 'numeric', year: 'numeric' }
  return new Intl.DateTimeFormat('en', options).format(value)
}

export function formatWhen(date: string, now: Date, style: DateStyle): string {
  return style === 'relative' ? formatRelativeTime(date, now) : formatShortDate(date, now)
}

export function counted(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

export function formatCount(value: number): string {
  return value >= 10_000
    ? new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
    : value.toLocaleString('en')
}
