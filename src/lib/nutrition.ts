import type { Profile } from './storage'

export interface Targets {
  kcal: number
  protein: number
  carbs: number
  fat: number
  tdee: number
  proteinRange: [number, number]
}

/** Mifflin-St Jeor BMR × 1.55 activity, minus 500 kcal for ~0.5 kg/week loss. */
export function calcTargets(p: Profile, override?: { kcal?: number; protein?: number }): Targets {
  const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'male' ? 5 : -161)
  const tdee = Math.round(bmr * 1.55)
  const auto = Math.max(Math.round((tdee - 500) / 10) * 10, p.sex === 'male' ? 1500 : 1200)
  const proteinRange: [number, number] = [Math.round(p.goalKg * 1.8), Math.round(p.goalKg * 2.2)]
  const kcal = override?.kcal || auto
  const protein = override?.protein || Math.round(p.goalKg * 2)
  const fat = Math.round((kcal * 0.27) / 9)
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4))
  return { kcal, protein, carbs, fat, tdee, proteinRange }
}
