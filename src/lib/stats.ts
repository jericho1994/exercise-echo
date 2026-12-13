import { EXERCISES } from '../data/exercises'
import { MUSCLES } from '../data/muscles'
import { PROGRAM } from '../data/program'
import type { DayKey, MuscleId, Prescription } from '../data/types'
import type { SetLog } from './storage'
import { isoForDay } from './date'

export interface MuscleHit {
  exerciseId: string
  day: DayKey
  role: 'primary' | 'secondary'
  sets: number
}

export interface MuscleVolume {
  /** primary sets count 1, secondary 0.5 */
  sets: number
  hits: MuscleHit[]
}

export function weeklyVolume(): Record<MuscleId, MuscleVolume> {
  const out = Object.fromEntries(Object.keys(MUSCLES).map((k) => [k, { sets: 0, hits: [] as MuscleHit[] }])) as Record<
    MuscleId,
    MuscleVolume
  >
  for (const day of PROGRAM) {
    for (const b of day.blocks) {
      const ex = EXERCISES[b.exerciseId]
      const sets = b.note?.startsWith('Finisher') ? 3 : b.sets
      ex.primary.forEach((m) => {
        out[m].sets += sets
        out[m].hits.push({ exerciseId: ex.id, day: day.key, role: 'primary', sets })
      })
      ex.secondary.forEach((m) => {
        out[m].sets += sets * 0.5
        out[m].hits.push({ exerciseId: ex.id, day: day.key, role: 'secondary', sets })
      })
    }
  }
  return out
}

export const blockKey = (b: Prescription, i: number) => `${i}-${b.exerciseId}`

export function dayProgress(key: DayKey, log: SetLog) {
  const day = PROGRAM.find((d) => d.key === key)!
  const date = isoForDay(key)
  const entry = log[date] ?? {}
  let done = 0
  let total = 0
  day.blocks.forEach((b, i) => {
    total += b.sets
    done += Math.min(b.sets, entry[blockKey(b, i)] ?? 0)
  })
  return { done, total, pct: total ? done / total : 0 }
}

export function bmi(kg: number, cm: number) {
  const m = cm / 100
  return kg / (m * m)
}

export function bmiLabel(v: number) {
  if (v < 18.5) return 'Underweight'
  if (v < 25) return 'Healthy'
  if (v < 30) return 'Overweight'
  if (v < 35) return 'Obesity I'
  if (v < 40) return 'Obesity II'
  return 'Obesity III'
}
