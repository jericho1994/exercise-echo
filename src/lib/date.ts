import { DAY_ORDER } from '../data/program'
import type { DayKey } from '../data/types'

export const isoDate = (d: Date) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Date of the given weekday within the current Monday-based week. */
export function dateForDay(key: DayKey, ref = new Date()): Date {
  const idx = DAY_ORDER.indexOf(key)
  const todayIdx = (ref.getDay() + 6) % 7
  const d = new Date(ref)
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + (idx - todayIdx))
  return d
}

export const isoForDay = (key: DayKey) => isoDate(dateForDay(key))

export const prettyDate = (d: Date) => d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })

export const parseSeconds = (rest: string): number => {
  const m = rest.match(/(\d+)\s*s/)
  if (m) return Number(m[1])
  const min = rest.match(/(\d+)\s*min/)
  if (min) return Number(min[1]) * 60
  return 60
}
