import { createContext, useContext } from 'react'
import type { Prescription } from '../data/types'

export interface UiApi {
  openExercise: (id: string, rx?: Prescription) => void
  startRest: (seconds: number, label?: string) => void
}

export const UiContext = createContext<UiApi>({ openExercise: () => {}, startRest: () => {} })
export const useUi = () => useContext(UiContext)
