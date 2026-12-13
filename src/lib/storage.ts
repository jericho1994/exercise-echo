import { useCallback, useEffect, useState } from 'react'

const PREFIX = 'forge:'
const EVENT = 'forge-storage'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

/** localStorage-backed state that stays in sync across components and tabs. */
export function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => read(key, fallback))

  useEffect(() => {
    const sync = (e: Event) => {
      if (e instanceof StorageEvent && e.key !== PREFIX + key) return
      if (e instanceof CustomEvent && e.detail !== key) return
      setValue(read(key, fallback))
    }
    window.addEventListener('storage', sync)
    window.addEventListener(EVENT, sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener(EVENT, sync)
    }
    // fallback is intentionally not a dependency: it's only the initial default
  }, [key])

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = read(key, fallback)
      const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(resolved))
      } catch {
        /* storage full or blocked — keep in memory */
      }
      setValue(resolved)
      window.dispatchEvent(new CustomEvent(EVENT, { detail: key }))
    },
    [key],
  )

  return [value, set] as const
}

export interface Profile {
  sex: 'male' | 'female'
  age: number
  heightCm: number
  weightKg: number
  goalKg: number
}

export const DEFAULT_PROFILE: Profile = { sex: 'male', age: 30, heightCm: 165, weightKg: 95, goalKg: 72 }

/** sets done per exercise: date -> blockKey -> count */
export type SetLog = Record<string, Record<string, number>>
export type WalkLog = Record<string, boolean>
export type WeightEntry = { date: string; kg: number }
